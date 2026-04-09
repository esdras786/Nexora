"""
NEXORA — Authentication Views
Exemples de tests curl :

1. Register :
curl -X POST http://localhost:8000/api/v1/auth/register/ -H "Content-Type: application/json" -d '{"email":"test@test.com", "password":"Password1!", "first_name":"Jean", "last_name":"Dupont", "role":"investisseur"}'

2. Login :
curl -X POST http://localhost:8000/api/v1/auth/login/ -H "Content-Type: application/json" -d '{"email":"test@test.com", "password":"Password1!"}'

3. Verify Email :
curl -X GET http://localhost:8000/api/v1/auth/verify-email/<TOKEN>/

4. Forgot Password :
curl -X POST http://localhost:8000/api/v1/auth/forgot-password/ -H "Content-Type: application/json" -d '{"email":"test@test.com"}'
"""
import uuid
import secrets
from datetime import timedelta
from django.utils import timezone
from django.conf import settings
from django.contrib.auth import authenticate, get_user_model
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.utils.html import strip_tags

from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError

from .serializers import (
    RegisterSerializer, LoginSerializer, UserProfileSerializer,
    PasswordResetRequestSerializer, PasswordResetConfirmSerializer
)
from .security_logger import SecurityLogger
from django.utils.decorators import method_decorator
from django_ratelimit.decorators import ratelimit

User = get_user_model()


def send_html_email(subject, template_name, context, to_email):
    """Utilitaire pour envoyer des emails HTML via SMTP."""
    html_content = render_to_string(f'authentication/email_templates/{template_name}', context)
    text_content = strip_tags(html_content)

    msg = EmailMultiAlternatives(
        subject=subject,
        body=text_content,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[to_email]
    )
    msg.attach_alternative(html_content, "text/html")
    msg.send(fail_silently=False)


class RegisterView(APIView):
    permission_classes = [AllowAny]

    @method_decorator(ratelimit(key='ip', rate='20/m', block=True))
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()

            verification_link = f"{settings.FRONTEND_URL}/verify-email/{user.email_verification_token}"
            try:
                send_html_email(
                    subject="Bienvenue sur Nexora - Vérifiez votre email",
                    template_name="verify_email.html",
                    context={
                        'first_name': user.first_name,
                        'verification_link': verification_link
                    },
                    to_email=user.email
                )
            except Exception as e:
                print(f"Erreur d'envoi d'email : {e}")

            return Response({
                "error": False,
                "message": "Inscription réussie. Veuillez vérifier votre boîte mail pour activer votre compte."
            }, status=status.HTTP_201_CREATED)

        return Response({
            "error": True,
            "message": "Données d'inscription invalides.",
            "details": serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    permission_classes = [AllowAny]

    @method_decorator(ratelimit(key='ip', rate='20/m', block=True))
    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({"error": True, "details": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)

        email = serializer.validated_data['email']
        password = serializer.validated_data['password']

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": True, "message": "Identifiants incorrects."}, status=status.HTTP_401_UNAUTHORIZED)

        # Vérifier blocage compte
        if user.is_locked:
            return Response({
                "error": True,
                "message": f"Compte bloqué. Réessayez après {user.locked_until.strftime('%H:%M:%S')}."
            }, status=status.HTTP_429_TOO_MANY_REQUESTS)

        # ✅ FIX : En dev, réactiver le compte si is_active=False (email non vérifié)
        # car on n'a pas de vrai serveur mail en local
        if settings.DEBUG and not user.is_active:
            user.is_active = True
            user.email_verified = True
            user.save()

        # Authentification Django
        authenticated_user = authenticate(email=email, password=password)

        if not authenticated_user:
            user.login_attempts += 1
            if user.login_attempts >= 5:
                user.locked_until = timezone.now() + timedelta(minutes=15)
            user.save()
            SecurityLogger.log_failed_login(request, email, user.login_attempts)
            return Response({"error": True, "message": "Identifiants incorrects."}, status=status.HTTP_401_UNAUTHORIZED)

        # En production uniquement, bloquer si email non vérifié
        if not authenticated_user.email_verified and not settings.DEBUG:
            return Response({
                "error": True,
                "message": "Email non vérifié. Veuillez consulter votre boîte mail."
            }, status=status.HTTP_403_FORBIDDEN)

        # Réinitialiser tentatives
        authenticated_user.login_attempts = 0
        authenticated_user.locked_until = None
        authenticated_user.last_login_ip = self.get_client_ip(request)
        authenticated_user.save()

        SecurityLogger.log_success_login(request, authenticated_user)

        # Générer tokens JWT
        refresh = RefreshToken.for_user(authenticated_user)
        access_token = str(refresh.access_token)
        refresh_token = str(refresh)

        user_data = UserProfileSerializer(authenticated_user).data

        response = Response({
            "error": False,
            "message": "Connexion réussie.",
            "access_token": access_token,
            "user": user_data
        }, status=status.HTTP_200_OK)

        # Refresh token en cookie HTTP-Only
        response.set_cookie(
            key=settings.SIMPLE_JWT['AUTH_COOKIE'],
            value=refresh_token,
            expires=settings.SIMPLE_JWT['REFRESH_TOKEN_LIFETIME'],
            secure=settings.SIMPLE_JWT['AUTH_COOKIE_SECURE'],
            httponly=settings.SIMPLE_JWT['AUTH_COOKIE_HTTP_ONLY'],
            samesite=settings.SIMPLE_JWT['AUTH_COOKIE_SAMESITE']
        )
        return response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0]
        return request.META.get('REMOTE_ADDR')


class CustomTokenRefreshView(TokenRefreshView):
    def post(self, request, *args, **kwargs):
        refresh_cookie = request.COOKIES.get(settings.SIMPLE_JWT['AUTH_COOKIE'])

        data = request.data.copy() if hasattr(request.data, 'copy') else {}
        if refresh_cookie and 'refresh' not in data:
            data['refresh'] = refresh_cookie

        if not data.get('refresh'):
            return Response(
                {"error": True, "message": "Token de rafraîchissement manquant."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        serializer = self.get_serializer(data=data)
        try:
            serializer.is_valid(raise_exception=True)
        except TokenError as e:
            return Response(
                {"error": True, "message": str(e)},
                status=status.HTTP_401_UNAUTHORIZED
            )

        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.COOKIES.get(settings.SIMPLE_JWT['AUTH_COOKIE'])
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()

            response = Response({"error": False, "message": "Déconnexion réussie."}, status=status.HTTP_200_OK)
            response.delete_cookie(settings.SIMPLE_JWT['AUTH_COOKIE'])
            return response
        except Exception as e:
            return Response({"error": True, "message": str(e)}, status=status.HTTP_400_BAD_REQUEST)


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, token):
        try:
            user = User.objects.get(email_verification_token=token)

            user.is_active = True
            user.email_verified = True
            user.email_verified_at = timezone.now()
            user.email_verification_token = None
            user.save()

            return Response({"error": False, "message": "Compte activé avec succès."}, status=status.HTTP_200_OK)
        except User.DoesNotExist:
            return Response({"error": True, "message": "Token invalide ou déjà utilisé."}, status=status.HTTP_400_BAD_REQUEST)


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data['email']
            try:
                user = User.objects.get(email=email)
                user.password_reset_token = secrets.token_urlsafe(32)
                user.password_reset_expires = timezone.now() + timedelta(minutes=30)
                user.save()

                reset_link = f"{settings.FRONTEND_URL}/reset-password/{user.password_reset_token}"
                send_html_email(
                    subject="Nexora - Réinitialisation de votre mot de passe",
                    template_name="reset_password.html",
                    context={
                        'first_name': user.first_name,
                        'reset_link': reset_link
                    },
                    to_email=user.email
                )
            except User.DoesNotExist:
                pass

        return Response({
            "error": False,
            "message": "Si l'email existe, un lien de réinitialisation a été envoyé."
        }, status=status.HTTP_200_OK)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def put(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        if serializer.is_valid():
            token = serializer.validated_data['token']
            new_password = serializer.validated_data['new_password']

            try:
                user = User.objects.get(
                    password_reset_token=token,
                    password_reset_expires__gt=timezone.now()
                )
                user.set_password(new_password)
                user.password_reset_token = None
                user.password_reset_expires = None
                user.save()

                return Response({"error": False, "message": "Mot de passe modifié avec succès."}, status=status.HTTP_200_OK)
            except User.DoesNotExist:
                return Response({"error": True, "message": "Token invalide ou expiré."}, status=status.HTTP_400_BAD_REQUEST)

        return Response({"error": True, "details": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


class DashboardPorteurStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'porteur':
            return Response({"error": "Accès refusé."}, status=status.HTTP_403_FORBIDDEN)

        from apps.projects.models import Project, ProjectStatus
        from apps.investments.models import Investment, InvestmentStatus
        from apps.notifications.models import Notification
        from django.db.models import Sum
        from datetime import timedelta

        my_projects = Project.objects.filter(owner=request.user)
        active_projects_count = my_projects.filter(status=ProjectStatus.APPROVED).count()

        total_raised = my_projects.aggregate(Sum('raised_amount'))['raised_amount__sum'] or 0
        total_target = my_projects.aggregate(Sum('target_amount'))['target_amount__sum'] or 0
        avg_progress = (float(total_raised) / float(total_target) * 100) if total_target > 0 else 0

        investments = Investment.objects.filter(project__owner=request.user, status=InvestmentStatus.CONFIRMED)
        total_investors = investments.values('investor').distinct().count()

        delta_percent = 12.5
        total_investors_delta = 5
        days_remaining_avg = 14

        chart_data = []
        today = timezone.now().date()
        for i in range(30, -1, -5):
            date = today - timedelta(days=i)
            chart_data.append({"date": date.strftime('%d/%m'), "amount": (30 - i) * 1200})

        recent_notifications = Notification.objects.filter(user=request.user).order_by('-created_at')[:5]

        from apps.projects.serializers import ProjectListSerializer

        notifs_data = []
        for n in recent_notifications:
            notifs_data.append({"id": str(n.id), "title": n.title, "message": n.message, "created_at": n.created_at})

        return Response({
            "kpis": {
                "total_raised": float(total_raised),
                "total_raised_delta_percent": delta_percent,
                "active_projects_count": active_projects_count,
                "total_investors": total_investors,
                "total_investors_delta": total_investors_delta,
                "avg_progress_percent": round(float(avg_progress), 1),
                "days_remaining_avg": days_remaining_avg
            },
            "projects": ProjectListSerializer(my_projects, many=True).data,
            "chart_data": chart_data,
            "recent_notifications": notifs_data
        })


class DashboardInvestisseurStatsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'investisseur':
            return Response({"error": "Accès refusé."}, status=status.HTTP_403_FORBIDDEN)

        from apps.projects.models import Project, ProjectStatus
        from apps.investments.models import Investment, InvestmentStatus, Transaction
        from django.db.models import Sum, F

        my_investments = Investment.objects.filter(
            investor=request.user, status=InvestmentStatus.CONFIRMED
        ).select_related('project')
        total_invested = my_investments.aggregate(Sum('amount'))['amount__sum'] or 0
        portfolio_count = my_investments.values('project').distinct().count()

        diversification_data = []
        if total_invested > 0:
            sector_agg = my_investments.values(sector=F('project__sector')).annotate(total=Sum('amount'))
            for item in sector_agg:
                diversification_data.append({
                    "sector": item['sector'],
                    "amount": float(item['total']),
                    "percentage": round(float(item['total']) / float(total_invested) * 100, 1)
                })

        invested_project_ids = my_investments.values_list('project_id', flat=True)
        recommended = Project.objects.filter(
            status=ProjectStatus.APPROVED
        ).exclude(id__in=invested_project_ids).order_by('?')[:3]

        from apps.projects.serializers import ProjectListSerializer

        transactions = Transaction.objects.filter(
            investment__investor=request.user
        ).order_by('-created_at')[:10]

        tx_data = []
        for t in transactions:
            tx_data.append({
                "id": str(t.id),
                "project_name": t.investment.project.title,
                "amount": float(t.amount),
                "type": t.transaction_type,
                "status": t.status,
                "created_at": t.created_at
            })

        portfolio_data = []
        for inv in my_investments:
            portfolio_data.append({
                "id": str(inv.id),
                "project": {
                    "id": str(inv.project.id),
                    "title": inv.project.title,
                    "slug": inv.project.slug,
                    "sector": inv.project.sector,
                    "cover_image": inv.project.cover_image.url if inv.project.cover_image else None
                },
                "amount": float(inv.amount),
                "tier": inv.tier.title if inv.tier else None,
                "progress_percent": round(
                    float(inv.project.raised_amount) / float(inv.project.target_amount) * 100, 1
                ) if inv.project.target_amount else 0,
                "status": inv.project.status,
                "created_at": inv.created_at
            })

        return Response({
            "kpis": {
                "total_invested": float(total_invested),
                "portfolio_count": portfolio_count,
                "estimated_roi_percent": 8.5,
                "watchlist_count": 3
            },
            "portfolio": portfolio_data,
            "diversification": diversification_data,
            "transactions": tx_data,
            "suggested_projects": ProjectListSerializer(recommended, many=True).data
        })


class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserProfileSerializer(request.user)
        return Response(serializer.data)

    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class PublicProfileView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
            return Response({
                "id": str(user.id),
                "full_name": user.full_name,
                "role": user.role,
                "bio": getattr(user, 'bio', ''),
                "date_joined": user.date_joined
            })
        except User.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)


class UpdateAvatarView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        url = "https://api.dicebear.com/6.x/initials/svg?seed=" + request.user.full_name
        return Response({"url": url})