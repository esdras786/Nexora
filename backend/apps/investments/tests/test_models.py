from django.test import TestCase
from apps.investments.models import Investment, Transaction, InvestmentStatus, TransactionType, TransactionStatus
from apps.projects.models import Project
from django.contrib.auth import get_user_model

User = get_user_model()

class InvestmentModelTests(TestCase):
    def setUp(self):
        self.investor = User.objects.create_user(email='invest@test.com', password='pw')
        self.owner = User.objects.create_user(email='owner@test.com', password='pw')
        self.project = Project.objects.create(
            owner=self.owner, title="Proj", target_amount=1000, sector="AI_TECH"
        )
        self.investment = Investment.objects.create(
            investor=self.investor,
            project=self.project,
            amount=500
        )
        self.transaction = Transaction.objects.create(
            investment=self.investment,
            amount=500,
            transaction_type=TransactionType.PAYMENT,
            status=TransactionStatus.SUCCESS
        )

    def test_investment_str(self):
        self.assertIn("500", str(self.investment))
        self.assertIn("Proj", str(self.investment))

    def test_transaction_str(self):
        self.assertIn("PAYMENT", str(self.transaction))
        self.assertIn("500", str(self.transaction))
