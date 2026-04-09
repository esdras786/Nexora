"""
NEXORA — Investments URLs
"""
from django.urls import path
from .views import (
    CreateInvestmentView,
    StripeWebhookView,
    InvestmentListView,
    InvestmentDetailView,
    ExportTransactionsCSVView
)

app_name = 'investments'

urlpatterns = [
    path('', CreateInvestmentView.as_view(), name='create'),
    path('my/', InvestmentListView.as_view(), name='my-investments'),
    path('webhook/stripe/', StripeWebhookView.as_view(), name='stripe-webhook'),
    path('export-csv/', ExportTransactionsCSVView.as_view(), name='export-csv'),
    path('<str:pk>/', InvestmentDetailView.as_view(), name='detail'),
]
