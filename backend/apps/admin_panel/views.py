"""
NEXORA — Admin Panel Views
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser
from django.db.models import Sum, Count, Q
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth import get_user_model

from apps.projects.models import Project, ProjectStatus
from apps.projects.serializers import ProjectListSerializer
from apps.investments.models import Investment, InvestmentStatus, Transaction
from apps.authentication.serializers import UserProfileSerializer
import csv
from django.http import HttpResponse

User = get_user_model()

class AdminStatsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        total_raised = Project.objects.filter(status__in=[ProjectStatus.APPROVED, ProjectStatus.COMPLETED]).aggregate(Sum('raised_amount'))['raised_amount__sum'] or 0
        active_projects = Project.objects.filter(status=ProjectStatus.APPROVED).count()
        total_users = User.objects.count()
        
        today = timezone.now().date()
        today_transactions = Transaction.objects.filter(created_at__date=today).count()
        
        pending_validations = Project.objects.filter(status__in=[ProjectStatus.SUBMITTED, ProjectStatus.UNDER_REVIEW]).count()
        
        # MOCK Commission
        monthly_revenue_commission = float(total_raised) * 0.05 # simulation

        return Response({
            "total_raised_platform": float(total_raised),
            "active_projects": active_projects,
            "total_users": total_users,
            "today_transactions": today_transactions,
            "pending_validations": pending_validations,
            "monthly_revenue_commission": monthly_revenue_commission
        })


class AdminProjectQueueView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        projects = Project.objects.filter(
            status__in=[ProjectStatus.SUBMITTED, ProjectStatus.UNDER_REVIEW]
        ).order_by('created_at')
        
        data = []
        now = timezone.now()
        for p in projects:
            days_since = (now - p.created_at).days
            data.append({
                "id": str(p.id),
                "title": p.title,
                "owner_name": p.owner.full_name,
                "sector": p.sector,
                "target_amount": float(p.target_amount),
                "status": p.status,
                "days_since_submission": days_since,
                "created_at": p.created_at
            })
        return Response(data)

class AdminProjectStatusView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, pk):
        try:
            project = Project.objects.get(pk=pk)
        except Project.DoesNotExist:
            return Response(status=404)
            
        new_status = request.data.get('status')
        rejection_reason = request.data.get('rejection_reason', '')
        
        if new_status in dict(ProjectStatus.choices):
            if new_status == 'REJECTED' and rejection_reason:
                project.rejection_reason = rejection_reason
            project.status = new_status
            project.save()
            
            # Send Notification en réalité ici
            return Response({"success": True, "status": project.status})
        return Response({"error": "Status invalide"}, status=400)


class AdminUsersView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        users = User.objects.all().order_by('-created_at')
        return Response([{
            "id": str(u.id),
            "email": u.email,
            "first_name": u.first_name,
            "last_name": u.last_name,
            "role": u.role,
            "is_active": u.is_active,
            "kyc_verified": getattr(u, 'kyc_verified', False), # mock if not exist
            "created_at": u.created_at
        } for u in users])

    def patch(self, request):
        user_id = request.data.get('id')
        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response(status=404)
            
        if 'is_active' in request.data:
            user.is_active = request.data['is_active']
        if 'role' in request.data:
            user.role = request.data['role']
        user.save()
        return Response({"success": True})


class AdminTransactionsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        transactions = Transaction.objects.all().order_by('-created_at')[:50] # limité pour la démo
        data = []
        for t in transactions:
            data.append({
                "id": str(t.id),
                "date": t.created_at,
                "investor": t.investment.investor.full_name if getattr(t, 'investment', None) else 'N/A',
                "project": t.investment.project.title if getattr(t, 'investment', None) else 'N/A',
                "amount": float(t.amount),
                "type": t.transaction_type,
                "status": t.status,
                "stripe_ref": t.gateway_ref
            })
        return Response(data)

class AdminExportTransactionsCSV(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        transactions = Transaction.objects.all().order_by('-created_at').select_related('investment__investor', 'investment__project')
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="transactions_nexora.csv"'
        
        writer = csv.writer(response)
        writer.writerow(['ID', 'Date', 'Investisseur', 'Projet', 'Montant', 'Type', 'Statut', 'Référence Gateway'])
        
        for t in transactions:
            investor_name = t.investment.investor.full_name if getattr(t, 'investment', None) and getattr(t.investment, 'investor', None) else 'N/A'
            project_title = t.investment.project.title if getattr(t, 'investment', None) and getattr(t.investment, 'project', None) else 'N/A'
            
            writer.writerow([
                str(t.id),
                t.created_at.strftime('%Y-%m-%d %H:%M'),
                investor_name,
                project_title,
                float(t.amount),
                t.transaction_type,
                t.status,
                t.gateway_ref or ''
            ])
            
        return response
