"""
NEXORA — Modèles Projects
"""
import uuid
from django.db import models
from django.utils.text import slugify
from django.conf import settings


class ProjectStatus(models.TextChoices):
    DRAFT        = 'DRAFT',        'Brouillon'
    SUBMITTED    = 'SUBMITTED',    'Soumis'
    UNDER_REVIEW = 'UNDER_REVIEW', 'En révision'
    APPROVED     = 'APPROVED',     'Approuvé'
    REJECTED     = 'REJECTED',     'Refusé'
    COMPLETED    = 'COMPLETED',    'Complété'
    EXPIRED      = 'EXPIRED',      'Expiré'


class ProjectSector(models.TextChoices):
    FINTECH   = 'FINTECH',   'Fintech'
    GREENTECH = 'GREENTECH', 'GreenTech'
    AI_TECH   = 'AI_TECH',   'IA & Tech'
    AGRITECH  = 'AGRITECH',  'AgriTech'
    SANTE     = 'SANTE',     'Santé'
    EDUCATION = 'EDUCATION', 'Éducation'
    ENERGIE   = 'ENERGIE',   'Énergie'
    IMMO      = 'IMMO',      'Immobilier'
    AUTRE     = 'AUTRE',     'Autre'


class Project(models.Model):
    id    = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='projects',
        verbose_name='Porteur',
    )

    # Contenu
    title             = models.CharField(max_length=200)
    slug              = models.SlugField(max_length=220, unique=True, blank=True)
    description_short = models.CharField(max_length=500)
    description_long  = models.TextField()

    # Catégorisation
    sector = models.CharField(max_length=20, choices=ProjectSector.choices)
    status = models.CharField(
        max_length=20, choices=ProjectStatus.choices, default=ProjectStatus.DRAFT
    )

    # Financement
    target_amount = models.DecimalField(max_digits=12, decimal_places=2)
    raised_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    currency      = models.CharField(max_length=3, default='EUR')

    # Calendrier
    start_date = models.DateField(null=True, blank=True)
    end_date   = models.DateField(null=True, blank=True)

    # Médias
    cover_image   = models.URLField(blank=True, null=True)
    video_url     = models.URLField(blank=True, null=True)
    pitch_deck_url = models.URLField(blank=True, null=True)

    # Process
    rejection_reason = models.TextField(blank=True, null=True)
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='reviewed_projects',
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'projects'
        verbose_name = 'Projet'
        verbose_name_plural = 'Projets'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['sector']),
            models.Index(fields=['owner']),
        ]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)
            slug = base_slug
            counter = 1
            while Project.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        super().save(*args, **kwargs)

    @property
    def funding_percentage(self):
        if self.target_amount == 0:
            return 0
        return round((self.raised_amount / self.target_amount) * 100, 1)

    @property
    def is_fully_funded(self):
        return self.raised_amount >= self.target_amount


class Tier(models.Model):
    """Palier d'investissement d'un projet."""
    id      = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='tiers')

    title        = models.CharField(max_length=200)
    amount       = models.DecimalField(max_digits=12, decimal_places=2)
    description  = models.TextField()
    max_investors = models.PositiveIntegerField(null=True, blank=True)
    perks        = models.JSONField(default=list, blank=True)  # liste des avantages

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'project_tiers'
        ordering = ['amount']

    def __str__(self):
        return f"{self.project.title} — {self.title} ({self.amount}€)"

    @property
    def spots_remaining(self):
        if self.max_investors is None:
            return None
        booked = self.investments.filter(
            status__in=['CONFIRMED', 'PENDING']
        ).count()
        return max(0, self.max_investors - booked)


class ProjectMedia(models.Model):
    """Médias associés à un projet (images, vidéos, PDFs)."""

    class MediaType(models.TextChoices):
        IMAGE = 'IMAGE', 'Image'
        VIDEO = 'VIDEO', 'Vidéo'
        PDF   = 'PDF',   'Document PDF'

    id         = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project    = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='media')
    url        = models.URLField()
    media_type = models.CharField(max_length=10, choices=MediaType.choices, default=MediaType.IMAGE)
    order_index = models.PositiveIntegerField(default=0)
    alt_text   = models.CharField(max_length=200, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'project_media'
        ordering = ['order_index']

    def __str__(self):
        return f"{self.project.title} — {self.media_type} #{self.order_index}"


class ProjectUpdate(models.Model):
    """Actualités / mises à jour publiées par un porteur de projet."""
    id      = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='updates')
    author  = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='project_updates',
    )

    title        = models.CharField(max_length=300)
    content      = models.TextField()
    published_at = models.DateTimeField(auto_now_add=True)
    updated_at   = models.DateTimeField(auto_now=True)
    is_published = models.BooleanField(default=True)

    class Meta:
        db_table = 'project_updates'
        ordering = ['-published_at']

    def __str__(self):
        return f"[{self.project.title}] {self.title}"


class ProjectFavorite(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='favorites')
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'project_favorites'
        unique_together = ('user', 'project')
