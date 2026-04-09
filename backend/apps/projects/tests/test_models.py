from django.test import TestCase
from apps.projects.models import Project, Tier, ProjectStatus
from django.contrib.auth import get_user_model
from django.utils import timezone

User = get_user_model()

class ProjectModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='founder@test.com', password='pw')
        self.project = Project.objects.create(
            owner=self.user,
            title="Test Project 1",
            target_amount=10000,
            raised_amount=5000,
            sector="AI_TECH"
        )
        self.tier = Tier.objects.create(
            project=self.project,
            title="Tier 1",
            amount=500,
            description="Tier desc",
            max_investors=10
        )

    def test_funding_percentage(self):
        self.assertEqual(self.project.funding_percentage, 50.0)

    def test_funding_percentage_zero(self):
        self.project.target_amount = 0
        self.assertEqual(self.project.funding_percentage, 0)

    def test_is_fully_funded(self):
        self.assertFalse(self.project.is_fully_funded)
        self.project.raised_amount = 10000
        self.assertTrue(self.project.is_fully_funded)

    def test_tier_spots_remaining(self):
        self.assertEqual(self.tier.spots_remaining, 10)

    def test_tier_str(self):
        self.assertIn("Test Project 1", str(self.tier))
        self.assertIn("Tier 1", str(self.tier))

    def test_project_str(self):
        self.assertEqual(str(self.project), "Test Project 1")
