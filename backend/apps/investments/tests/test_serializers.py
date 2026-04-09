from django.test import TestCase
from apps.investments.serializers import InvestmentSerializer, CreateInvestmentSerializer
from apps.investments.models import Investment
from apps.projects.models import Project, Tier
from django.contrib.auth import get_user_model

User = get_user_model()

class InvestmentSerializerTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='test@example.com', password='pw')
        self.project = Project.objects.create(owner=self.user, title="Proj", sector="AI_TECH", target_amount=1000)
        self.tier = Tier.objects.create(project=self.project, title="Tier 1", amount=500)

    def test_create_investment_serializer(self):
        data = {
            "project_id": str(self.project.id),
            "tier_id": str(self.tier.id),
            "amount": 500
        }
        ser = CreateInvestmentSerializer(data=data)
        self.assertTrue(ser.is_valid(), ser.errors)

    def test_serialization(self):
        inv = Investment.objects.create(investor=self.user, project=self.project, amount=500, tier=self.tier)
        ser = InvestmentSerializer(inv)
        self.assertEqual(ser.data['amount'], '500.00')
