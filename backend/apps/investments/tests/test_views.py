from rest_framework.test import APITestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from apps.projects.models import Project, Tier
from apps.investments.models import Investment
from unittest.mock import patch
from decimal import Decimal
from django.test import override_settings

User = get_user_model()

@override_settings(CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}})
class InvestmentTests(APITestCase):
    def setUp(self):
        self.investisseur = User.objects.create_user(email='invest@test.com', password='pw2', role='investisseur')
        self.porteur = User.objects.create_user(email='porteur@test.com', password='pw1', role='porteur')
        
        self.project_active = Project.objects.create(owner=self.porteur, title="Active Proj", status="APPROVED", sector="TECH", target_amount=1000)
        self.project_expired = Project.objects.create(owner=self.porteur, title="Expired Proj", status="CLOSED", sector="TECH", target_amount=1000)
        
        self.tier = Tier.objects.create(project=self.project_active, title="Tier 1", amount=100)

        self.invest_url = reverse('investments:create')

    @patch('stripe.checkout.Session.create')
    def test_create_investment_session(self, mock_stripe):
        mock_stripe.return_value = type('obj', (object,), {'id': 'cs_test_123', 'url': 'http://stripe.com/test'})
        
        self.client.force_authenticate(user=self.investisseur)
        response = self.client.post(self.invest_url, {
            'project_id': self.project_active.id,
            'tier_id': self.tier.id,
            'amount': 200.0,
            'success_url': 'http://localhost/success',
            'cancel_url': 'http://localhost/cancel'
        }, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('checkout_url', response.data)
        self.assertTrue(Investment.objects.filter(investor=self.investisseur, project=self.project_active).exists())

    def test_create_investment_unauthenticated(self):
        response = self.client.post(self.invest_url, {
            'project_id': self.project_active.id,
            'tier_id': self.tier.id,
            'amount': 200.0
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_create_investment_expired_project(self):
        self.client.force_authenticate(user=self.investisseur)
        tier_expired = Tier.objects.create(project=self.project_expired, title="Tier expired", amount=100)

        response = self.client.post(self.invest_url, {
            'project_id': self.project_expired.id,
            'tier_id': tier_expired.id,
            'amount': 200.0
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('n\'est pas ouvert', response.data['error'])

    def test_webhook_payment_confirmed(self):
        investment = Investment.objects.create(
            investor=self.investisseur,
            project=self.project_active,
            tier=self.tier,
            amount=200.0,
            stripe_session_id="cs_test_hook"
        )
        
        webhook_payload = {
            "type": "checkout.session.completed",
            "data": {
                "object": {
                    "id": "cs_test_hook",
                    "payment_status": "paid"
                }
            }
        }
        
        # On bypasse la vérification du secret stripe via mock ou on envoie tel quel si le webhook est mocké
        with patch('stripe.Webhook.construct_event') as mock_event:
            mock_event.return_value = webhook_payload
            
            resp = self.client.post('/api/v1/investments/webhook/stripe/', webhook_payload, format='json')
            self.assertEqual(resp.status_code, status.HTTP_200_OK)
            
            investment.refresh_from_db()
            self.assertEqual(investment.status, 'CONFIRMED')

