"""
NEXORA — Modèles Investments & Transactions
"""
import uuid
from django.db import models
from django.conf import settings


class InvestmentStatus(models.TextChoices):
    PENDING   = 'PENDING',   'En attente'
    CONFIRMED = 'CONFIRMED', 'Confirmé'
    REFUNDED  = 'REFUNDED',  'Remboursé'
    FAILED    = 'FAILED',    'Échoué'


class TransactionType(models.TextChoices):
    INVESTMENT = 'INVESTMENT', 'Investissement'
    REFUND     = 'REFUND',     'Remboursement'
    COMMISSION = 'COMMISSION', 'Commission Nexora'
    PAYOUT     = 'PAYOUT',     'Versement porteur'


class TransactionStatus(models.TextChoices):
    PENDING   = 'PENDING',   'En attente'
    SUCCESS   = 'SUCCESS',   'Succès'
    FAILED    = 'FAILED',    'Échoué'
    CANCELLED = 'CANCELLED', 'Annulé'


class Investment(models.Model):
    id       = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    investor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='investments',
    )
    project = models.ForeignKey(
        'projects.Project',
        on_delete=models.CASCADE,
        related_name='investments',
    )
    tier = models.ForeignKey(
        'projects.Tier',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='investments',
    )

    # Montant
    amount   = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default='EUR')

    # Statut
    status = models.CharField(
        max_length=20,
        choices=InvestmentStatus.choices,
        default=InvestmentStatus.PENDING,
    )

    # Stripe
    stripe_payment_intent_id = models.CharField(max_length=200, blank=True, null=True)
    stripe_session_id        = models.CharField(max_length=200, blank=True, null=True)
    stripe_charge_id         = models.CharField(max_length=200, blank=True, null=True)

    # Notes
    notes = models.TextField(blank=True, null=True)

    # Timestamps
    created_at   = models.DateTimeField(auto_now_add=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    updated_at   = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'investments'
        verbose_name = 'Investissement'
        verbose_name_plural = 'Investissements'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['investor', 'status']),
            models.Index(fields=['project', 'status']),
            models.Index(fields=['stripe_payment_intent_id']),
        ]

    def __str__(self):
        return f"{self.investor.full_name} → {self.project.title} ({self.amount}€)"


class Transaction(models.Model):
    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    investment = models.ForeignKey(
        Investment,
        on_delete=models.CASCADE,
        related_name='transactions',
    )

    amount           = models.DecimalField(max_digits=12, decimal_places=2)
    currency         = models.CharField(max_length=3, default='EUR')
    transaction_type = models.CharField(max_length=20, choices=TransactionType.choices)
    status           = models.CharField(
        max_length=20,
        choices=TransactionStatus.choices,
        default=TransactionStatus.PENDING,
    )

    # Passerelle de paiement
    payment_gateway = models.CharField(max_length=50, default='STRIPE')
    gateway_ref     = models.CharField(max_length=200, blank=True, null=True)
    gateway_data    = models.JSONField(default=dict, blank=True)  # données brutes Stripe

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'transactions'
        verbose_name = 'Transaction'
        verbose_name_plural = 'Transactions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.transaction_type} — {self.amount}€ ({self.status})"
