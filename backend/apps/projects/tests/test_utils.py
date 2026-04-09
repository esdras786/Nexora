from django.test import TestCase
from apps.projects.utils import calculate_progress, calculate_days_remaining
from datetime import timedelta
from django.utils import timezone

class ProjectUtilsTests(TestCase):
    def test_calculate_progress(self):
        self.assertEqual(calculate_progress(500, 1000), 50.0)
        self.assertEqual(calculate_progress(0, 1000), 0.0)
        self.assertEqual(calculate_progress(1000, 0), 0)

    def test_calculate_days_remaining(self):
        self.assertEqual(calculate_days_remaining(None), 0)
        future_date = (timezone.now() + timedelta(days=5)).date()
        self.assertEqual(calculate_days_remaining(future_date), 5)
        past_date = (timezone.now() - timedelta(days=5)).date()
        self.assertEqual(calculate_days_remaining(past_date), 0)
