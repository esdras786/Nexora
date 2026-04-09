from django.test import TestCase
from apps.notifications.models import Notification, NotificationType
from django.contrib.auth import get_user_model

User = get_user_model()

class NotificationModelTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='notif@test.com', password='pw')
        self.notification = Notification.objects.create(
            user=self.user,
            type=NotificationType.SYSTEM,
            title="System Alert",
            message="This is a test notification."
        )

    def test_notification_str(self):
        self.assertIn("notif@test.com", str(self.notification))
        self.assertIn("System Alert", str(self.notification))
