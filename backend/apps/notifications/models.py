"""
NEXORA — Modèles Notifications
"""
import uuid
from django.db import models
from django.conf import settings


class NotificationType(models.TextChoices):
    # Projets
    PROJECT_SUBMITTED    = 'PROJECT_SUBMITTED',    'Projet soumis'
    PROJECT_APPROVED     = 'PROJECT_APPROVED',     'Projet approuvé'
    PROJECT_REJECTED     = 'PROJECT_REJECTED',     'Projet refusé'
    PROJECT_FUNDED       = 'PROJECT_FUNDED',       'Projet financé'
    PROJECT_UPDATE       = 'PROJECT_UPDATE',       'Mise à jour projet'
    PROJECT_EXPIRING     = 'PROJECT_EXPIRING',     'Projet bientôt expiré'

    # Investissements
    INVESTMENT_CONFIRMED = 'INVESTMENT_CONFIRMED', 'Investissement confirmé'
    INVESTMENT_REFUNDED  = 'INVESTMENT_REFUNDED',  'Investissement remboursé'
    NEW_INVESTMENT       = 'NEW_INVESTMENT',       'Nouvel investissement reçu'

    # Messagerie
    NEW_MESSAGE          = 'NEW_MESSAGE',          'Nouveau message'

    # KYC
    KYC_APPROVED         = 'KYC_APPROVED',         'KYC approuvé'
    KYC_REJECTED         = 'KYC_REJECTED',         'KYC refusé'

    # Système
    SYSTEM               = 'SYSTEM',               'Notification système'
    WELCOME              = 'WELCOME',              'Bienvenue'


class Notification(models.Model):
    id   = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )

    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.SYSTEM,
    )

    title = models.CharField(max_length=200)
    body  = models.TextField()

    is_read = models.BooleanField(default=False)
    read_at = models.DateTimeField(null=True, blank=True)

    # Entité liée (projet, investissement, message…)
    entity_id   = models.UUIDField(null=True, blank=True)
    entity_type = models.CharField(max_length=50, blank=True, null=True)

    # URL de redirection
    action_url = models.CharField(max_length=500, blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
            models.Index(fields=['user', 'created_at']),
        ]

    def __str__(self):
        return f"[{self.notification_type}] {self.user.email}: {self.title}"
