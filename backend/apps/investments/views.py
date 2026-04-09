"""
NEXORA — Investments Views (Stripe Integration)
"""
import stripe
from django.conf import settings
from django.utils import timezone
from rest_framework import views, generics, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.shortcuts import get_object_or_404
import csv
from django.http import HttpResponse

from .models import Investment, InvestmentStatus, Transaction, TransactionType, TransactionStatus
from apps.projects.models import Project, ProjectStatus, Tier
from apps.notifications.models import Notification, NotificationType
from .serializers import InvestmentCreateSerializer, InvestmentListSerializer

# Configuration Stripe
stripe.api_key = getattr(settings, 'STRIPE_SECRET_KEY', 'sk_test_mock')

class CreateInvestmentView(views.APIView):
    """
    Crée une intention d'investissement et une session Stripe Checkout.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        if request.user.role != 'investisseur':
            return Response({"error": "Seuls les investisseurs peuvent investir."}, status=status.HTTP_403_FORBIDDEN)

        serializer = InvestmentCreateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data
        project = get_object_or_404(Project, id=data['project_id'])

        if project.status != ProjectStatus.APPROVED:
            return Response({"error": "Le projet n'est pas ouvert aux investissements."}, status=status.HTTP_400_BAD_REQUEST)

        if project.end_date and project.end_date < timezone.now().date():
            return Response({"error": "La campagne de ce projet est terminée."}, status=status.HTTP_400_BAD_REQUEST)

        tier = None
        if data.get('tier_id'):
            tier = get_object_or_404(Tier, id=data['tier_id'], project=project)
            if data['amount'] < tier.amount:
                return Response({
                    "error": f"Le montant minimum pour cette contrepartie est de {tier.amount}€."
                }, status=status.HTTP_400_BAD_REQUEST)

        # Création de l'investissement initial (PENDING)
        investment = Investment.objects.create(
            investor=request.user,
            project=project,
            tier=tier,
            amount=data['amount'],
            status=InvestmentStatus.PENDING
        )

        frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
        
        # En mode DEV si la clé Stripe n'est pas vraiment valide ou si on veut bypass :
        if stripe.api_key == 'sk_test_mock' or stripe.api_key is None:
            # Fake Stripe mode
            investment.stripe_session_id = f"cs_test_{investment.id}"
            investment.save()
            mock_url = f"{frontend_url}/investissement/succes?session_id={investment.stripe_session_id}&simulated=true"
            # Auto-completer pour faciliter le dev :
            self.simulate_webhook(investment)
            return Response({"checkout_url": mock_url, "investment_id": investment.id}, status=status.HTTP_200_OK)

        # Création de la session Stripe
        try:
            checkout_session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                line_items=[{
                    'price_data': {
                        'currency': 'eur',
                        'unit_amount': int(data['amount'] * 100), # centimes
                        'product_data': {
                            'name': f"Investissement dans {project.title}",
                            'description': tier.title if tier else "Montant libre"
                        },
                    },
                    'quantity': 1,
                }],
                mode='payment',
                success_url=f"{frontend_url}/investissement/succes?session_id={{CHECKOUT_SESSION_ID}}",
                cancel_url=f"{frontend_url}/projets/{project.slug}?cancelled=true",
                client_reference_id=str(request.user.id),
                metadata={
                    'investment_id': str(investment.id),
                    'project_id': str(project.id),
                    'investor_id': str(request.user.id)
                }
            )
            
            investment.stripe_session_id = checkout_session.id
            investment.save()

            return Response({
                "checkout_url": checkout_session.url,
                "investment_id": investment.id
            }, status=status.HTTP_200_OK)

        except Exception as e:
            investment.status = InvestmentStatus.FAILED
            investment.notes = str(e)
            investment.save()
            return Response({"error": "Erreur lors de la création de la session de paiement."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

    def simulate_webhook(self, investment):
        """Helper pour valider localement sans Ngrok"""
        investment.status = InvestmentStatus.CONFIRMED
        investment.stripe_payment_intent_id = "pi_mock"
        investment.confirmed_at = timezone.now()
        investment.save()
        
        # Transaction
        Transaction.objects.create(
            investment=investment,
            amount=investment.amount,
            transaction_type=TransactionType.INVESTMENT,
            status=TransactionStatus.SUCCESS
        )
        
        # Incrementation
        project = investment.project
        project.raised_amount = float(project.raised_amount) + float(investment.amount)
        if project.raised_amount >= float(project.target_amount):
            project.status = ProjectStatus.COMPLETED
        project.save()


class StripeWebhookView(views.APIView):
    """
    Webhook pour recevoir les événements asynchrones de Stripe.
    Ne nécessite pas d'authentification JWT car il valide la signature HMAC.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        payload = request.body
        sig_header = request.META.get('HTTP_STRIPE_SIGNATURE')
        webhook_secret = getattr(settings, 'STRIPE_WEBHOOK_SECRET', None)

        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, webhook_secret
            )
        except ValueError as e:
            return Response("Invalid payload", status=status.HTTP_400_BAD_REQUEST)
        except stripe.error.SignatureVerificationError as e:
            # En développement, si on force les webhooks sans secret
            if webhook_secret is None or webhook_secret == 'whsec_mock':
                try:
                    import json
                    event = json.loads(payload)
                except Exception:
                    return Response("Invalid signature", status=status.HTTP_400_BAD_REQUEST)
            else:
                return Response("Invalid signature", status=status.HTTP_400_BAD_REQUEST)

        # Handle event
        try:
            event_type = event.get('type')
            
            if event_type == 'checkout.session.completed':
                session = event.get('data', {}).get('object', {})
                metadata = session.get('metadata', {})
                investment_id = metadata.get('investment_id')
                
                investment = Investment.objects.get(id=investment_id)
                if investment.status == InvestmentStatus.PENDING:
                    investment.status = InvestmentStatus.CONFIRMED
                    investment.stripe_payment_intent_id = session.get('payment_intent')
                    investment.confirmed_at = timezone.now()
                    investment.save()
                    
                    Transaction.objects.create(
                        investment=investment,
                        amount=investment.amount,
                        transaction_type=TransactionType.INVESTMENT,
                        status=TransactionStatus.SUCCESS,
                        gateway_ref=session.get('payment_intent'),
                        gateway_data=session
                    )
                    
                    project = investment.project
                    project.raised_amount = float(project.raised_amount) + float(investment.amount)
                    if project.raised_amount >= float(project.target_amount):
                        project.status = ProjectStatus.COMPLETED
                    project.save()

                    # Notifications
                    Notification.objects.create(
                        user=investment.investor,
                        type=NotificationType.SYSTEM,
                        title="Investissement Confirmé ! 🎉",
                        message=f"Votre investissement de {investment.amount}€ dans {project.title} a bien été enregistré.",
                        entity_id=str(investment.id)
                    )
                    
                    Notification.objects.create(
                        user=project.owner,
                        type=NotificationType.SYSTEM,
                        title="Nouvel investissement !",
                        message=f"{investment.investor.first_name} vient d'investir dans votre projet.",
                        entity_id=str(investment.id)
                    )

            elif event_type == 'payment_intent.payment_failed':
                intent = event.get('data', {}).get('object', {})
                # ... Logique d'erreur
                
            elif event_type == 'charge.refunded':
                charge = event.get('data', {}).get('object', {})
                # ... Logique de refund

            return Response({"status": "success"}, status=status.HTTP_200_OK)

        except Exception as e:
            return Response(str(e), status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class InvestmentListView(generics.ListAPIView):
    """
    Portefeuille de l'investisseur.
    """
    serializer_class = InvestmentListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Investment.objects.filter(
            investor=self.request.user,
            status=InvestmentStatus.CONFIRMED
        )


class InvestmentDetailView(generics.RetrieveAPIView):
    """
    Détail d'un investissement.
    """
    serializer_class = InvestmentListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Admin ou Propriétaire
        qs = Investment.objects.all()
        if self.request.user.role == 'admin':
            return qs
        return qs.filter(investor=self.request.user)

class ExportTransactionsCSVView(views.APIView):
    """
    Exporte l'historique des transactions de l'utilisateur en CSV.
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role not in ['investisseur', 'admin']:
            return Response({"error": "Accès refusé."}, status=status.HTTP_403_FORBIDDEN)
            
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="transactions_history.csv"'

        writer = csv.writer(response)
        writer.writerow(['Date', 'Projet (Ref)', 'Montant', 'Devise', 'Type', 'Statut', 'ID Transaction Gatway'])

        transactions = Transaction.objects.filter(investment__investor=request.user).order_by('-created_at')
        
        for t in transactions:
            writer.writerow([
                t.created_at.strftime("%Y-%m-%d %H:%M:%S"),
                t.investment.project.title,
                t.amount,
                t.currency,
                t.get_transaction_type_display(),
                t.get_status_display(),
                t.gateway_ref or 'N/A'
            ])

        return response
