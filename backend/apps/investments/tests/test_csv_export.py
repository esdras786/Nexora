"""
NEXORA — Tests Export CSV des Transactions
"""
import csv
import io
from django.test import override_settings
from rest_framework.test import APITestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status

from apps.projects.models import Project, Tier
from apps.investments.models import Investment, InvestmentStatus, Transaction, TransactionType, TransactionStatus

User = get_user_model()

OVERRIDE_CACHES = {
    'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}
}
OVERRIDE_CHANNEL_LAYERS = {
    'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}
}


@override_settings(CACHES=OVERRIDE_CACHES, CHANNEL_LAYERS=OVERRIDE_CHANNEL_LAYERS)
class ExportCSVTests(APITestCase):
    """Tests de la vue d'export CSV des transactions."""

    def setUp(self):
        # Création des utilisateurs
        self.investisseur = User.objects.create_user(
            email='csv_invest@test.com',
            password='StrongPw123!',
            role='investisseur',
            is_active=True
        )
        self.porteur = User.objects.create_user(
            email='csv_porteur@test.com',
            password='StrongPw123!',
            role='porteur',
            is_active=True
        )
        self.admin = User.objects.create_superuser(
            email='csv_admin@test.com',
            password='StrongPw123!'
        )

        # Projet de test
        self.project = Project.objects.create(
            owner=self.porteur,
            title='Projet CSV Test',
            description_short='Test',
            description_long='Description longue pour le test CSV.',
            sector='TECH',
            target_amount=10000,
            status='APPROVED'
        )
        self.tier = Tier.objects.create(
            project=self.project,
            title='Palier Test',
            amount=500,
            description='Palier de test'
        )

        # Investissement confirmé
        self.investment = Investment.objects.create(
            investor=self.investisseur,
            project=self.project,
            tier=self.tier,
            amount=500,
            status=InvestmentStatus.CONFIRMED
        )

        # Transaction associée
        self.transaction = Transaction.objects.create(
            investment=self.investment,
            amount=500,
            transaction_type=TransactionType.INVESTMENT,
            status=TransactionStatus.SUCCESS,
            gateway_ref='pi_test_csv_123'
        )

        self.export_url = reverse('investments:export-csv')

    # ─── Tests d'accès ───────────────────────────────────────────────────────

    def test_export_unauthenticated(self):
        """Un utilisateur non authentifié doit recevoir un 401."""
        response = self.client.get(self.export_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_export_porteur_forbidden(self):
        """Un porteur de projet ne peut pas accéder à cet export (403)."""
        self.client.force_authenticate(user=self.porteur)
        response = self.client.get(self.export_url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_export_investisseur_success(self):
        """Un investisseur peut exporter son historique en CSV."""
        self.client.force_authenticate(user=self.investisseur)
        response = self.client.get(self.export_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response['Content-Type'], 'text/csv')
        self.assertIn('attachment', response['Content-Disposition'])
        self.assertIn('transactions_history.csv', response['Content-Disposition'])

    def test_export_admin_success(self):
        """Un admin peut accéder à l'export CSV."""
        # L'admin n'a pas de transactions, mais peut accéder à la route
        self.client.force_authenticate(user=self.admin)
        response = self.client.get(self.export_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    # ─── Tests du contenu CSV ─────────────────────────────────────────────────

    def test_csv_header_columns(self):
        """Le CSV doit contenir les colonnes attendues."""
        self.client.force_authenticate(user=self.investisseur)
        response = self.client.get(self.export_url)

        content = response.content.decode('utf-8')
        reader = csv.reader(io.StringIO(content))
        header = next(reader)

        # Vérification des en-têtes
        self.assertIn('Date', header)
        self.assertIn('Montant', header)
        self.assertIn('Statut', header)

    def test_csv_contains_transaction_data(self):
        """Le CSV doit contenir les données de la transaction créée."""
        self.client.force_authenticate(user=self.investisseur)
        response = self.client.get(self.export_url)

        content = response.content.decode('utf-8')
        self.assertIn('Projet CSV Test', content)
        self.assertIn('500', content)
        self.assertIn('pi_test_csv_123', content)

    def test_csv_empty_for_new_user(self):
        """Un investisseur sans transactions voit un CSV avec seulement l'en-tête."""
        new_investor = User.objects.create_user(
            email='new_invest@test.com',
            password='StrongPw123!',
            role='investisseur',
            is_active=True
        )
        self.client.force_authenticate(user=new_investor)
        response = self.client.get(self.export_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        content = response.content.decode('utf-8')
        reader = csv.reader(io.StringIO(content))
        rows = list(reader)
        # Seulement la ligne d'en-tête
        self.assertEqual(len(rows), 1)

    def test_csv_isolation_between_users(self):
        """Deux investisseurs ne voient que leurs propres transactions."""
        other_investor = User.objects.create_user(
            email='other_invest@test.com',
            password='StrongPw123!',
            role='investisseur',
            is_active=True
        )
        # Créer un investissement pour l'autre investisseur
        other_investment = Investment.objects.create(
            investor=other_investor,
            project=self.project,
            amount=200,
            status=InvestmentStatus.CONFIRMED
        )
        Transaction.objects.create(
            investment=other_investment,
            amount=200,
            transaction_type=TransactionType.INVESTMENT,
            status=TransactionStatus.SUCCESS,
            gateway_ref='pi_other_user'
        )

        # L'investisseur principal ne voit PAS les transactions de l'autre
        self.client.force_authenticate(user=self.investisseur)
        response = self.client.get(self.export_url)
        content = response.content.decode('utf-8')

        self.assertIn('pi_test_csv_123', content)
        self.assertNotIn('pi_other_user', content)

    def test_csv_multiple_transactions(self):
        """Le CSV doit exporter plusieurs transactions dans le bon ordre."""
        # Ajouter une deuxième transaction
        investment2 = Investment.objects.create(
            investor=self.investisseur,
            project=self.project,
            amount=300,
            status=InvestmentStatus.CONFIRMED
        )
        Transaction.objects.create(
            investment=investment2,
            amount=300,
            transaction_type=TransactionType.INVESTMENT,
            status=TransactionStatus.SUCCESS,
            gateway_ref='pi_second_tx'
        )

        self.client.force_authenticate(user=self.investisseur)
        response = self.client.get(self.export_url)
        content = response.content.decode('utf-8')
        reader = csv.reader(io.StringIO(content))
        rows = list(reader)

        # En-tête + 2 transactions
        self.assertEqual(len(rows), 3)
        # Vérifier que les deux refs sont présentes
        self.assertIn('pi_test_csv_123', content)
        self.assertIn('pi_second_tx', content)

    def test_csv_gateway_ref_na_when_missing(self):
        """Quand gateway_ref est absent, le CSV doit afficher 'N/A'."""
        # Créer une transaction sans gateway_ref
        inv = Investment.objects.create(
            investor=self.investisseur,
            project=self.project,
            amount=100,
            status=InvestmentStatus.CONFIRMED
        )
        Transaction.objects.create(
            investment=inv,
            amount=100,
            transaction_type=TransactionType.INVESTMENT,
            status=TransactionStatus.SUCCESS,
            gateway_ref=None  # Pas de référence
        )

        self.client.force_authenticate(user=self.investisseur)
        response = self.client.get(self.export_url)
        content = response.content.decode('utf-8')
        self.assertIn('N/A', content)
