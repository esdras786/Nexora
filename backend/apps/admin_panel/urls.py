"""
NEXORA — Admin Panel URLs
"""
from django.urls import path
from .views import (
    AdminStatsView,
    AdminProjectQueueView,
    AdminProjectStatusView,
    AdminUsersView,
    AdminTransactionsView,
    AdminExportTransactionsCSV,
)

app_name = 'admin_panel'

urlpatterns = [
    path('stats/', AdminStatsView.as_view(), name='stats'),
    path('projects/queue/', AdminProjectQueueView.as_view(), name='queue'),
    path('projects/<str:pk>/status/', AdminProjectStatusView.as_view(), name='project-status'),
    path('users/', AdminUsersView.as_view(), name='users'),
    path('transactions/', AdminTransactionsView.as_view(), name='transactions'),
    path('transactions/export/csv/', AdminExportTransactionsCSV.as_view(), name='export-transactions-csv'),
]
