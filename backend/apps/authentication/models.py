"""
NEXORA — Modèle User personnalisé
"""
import uuid
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin, BaseUserManager
from django.db import models
from django.utils import timezone


class UserRole(models.TextChoices):
    PORTEUR       = 'porteur',       'Porteur de Projet'
    INVESTISSEUR  = 'investisseur',  'Investisseur'
    ADMIN         = 'admin',         'Administrateur'


class KYCStatus(models.TextChoices):
    PENDING  = 'pending',  'En attente'
    APPROVED = 'approved', 'Approuvé'
    REJECTED = 'rejected', 'Rejeté'


class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("L'adresse email est obligatoire.")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('role', UserRole.ADMIN)
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('email_verified', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # Identité
    email      = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=100)
    last_name  = models.CharField(max_length=100)

    # Rôle & KYC
    role       = models.CharField(max_length=20, choices=UserRole.choices)
    kyc_status = models.CharField(
        max_length=20, choices=KYCStatus.choices, default=KYCStatus.PENDING
    )

    # Profil
    avatar = models.URLField(blank=True, null=True)
    bio    = models.TextField(blank=True, null=True)
    phone  = models.CharField(max_length=20, blank=True, null=True)

    # Localisation
    country = models.CharField(max_length=100, blank=True, null=True)
    city    = models.CharField(max_length=100, blank=True, null=True)

    # Statut du compte
    is_active = models.BooleanField(default=False)  # activé après vérif email
    is_staff  = models.BooleanField(default=False)

    # Vérification email
    email_verified           = models.BooleanField(default=False)
    email_verification_token = models.CharField(max_length=200, blank=True, null=True)
    email_verified_at        = models.DateTimeField(null=True, blank=True)

    # Reset mot de passe
    password_reset_token   = models.CharField(max_length=200, blank=True, null=True)
    password_reset_expires = models.DateTimeField(null=True, blank=True)

    # Sécurité / anti-brute-force
    login_attempts = models.IntegerField(default=0)
    locked_until   = models.DateTimeField(null=True, blank=True)
    last_login_ip  = models.GenericIPAddressField(null=True, blank=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD  = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name', 'role']

    class Meta:
        db_table = 'users'
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.full_name} <{self.email}>"

    @property
    def full_name(self):
        return f"{self.first_name} {self.last_name}".strip()

    @property
    def is_locked(self):
        if self.locked_until and self.locked_until > timezone.now():
            return True
        return False

    @property
    def is_porteur(self):
        return self.role == UserRole.PORTEUR

    @property
    def is_investisseur(self):
        return self.role == UserRole.INVESTISSEUR

    @property
    def is_admin_role(self):
        return self.role == UserRole.ADMIN
