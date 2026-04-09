"""
NEXORA — Tests du système de Notifications
"""
from django.test import override_settings
from rest_framework.test import APITestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status

from apps.notifications.models import Notification, NotificationType

User = get_user_model()

OVERRIDE_CACHES = {
    'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}
}
OVERRIDE_CHANNEL_LAYERS = {
    'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}
}


@override_settings(CACHES=OVERRIDE_CACHES, CHANNEL_LAYERS=OVERRIDE_CHANNEL_LAYERS)
class NotificationListTests(APITestCase):
    """Tests de listage et filtrage des notifications."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='notif_user@test.com',
            password='StrongPw123!',
            role='investisseur',
            is_active=True
        )
        self.other_user = User.objects.create_user(
            email='other_notif@test.com',
            password='StrongPw123!',
            role='porteur',
            is_active=True
        )
        self.list_url = reverse('notifications:list')
        self.unread_url = reverse('notifications:unread_count')
        self.mark_read_url = reverse('notifications:mark_read')

        # Créer quelques notifications pour self.user
        self.notif1 = Notification.objects.create(
            user=self.user,
            notification_type=NotificationType.SYSTEM,
            title='Bienvenue sur Nexora',
            body='Votre compte a été créé avec succès.',
            is_read=False
        )
        self.notif2 = Notification.objects.create(
            user=self.user,
            notification_type=NotificationType.INVESTMENT_CONFIRMED,
            title='Investissement confirmé',
            body='Votre investissement de 500€ a été confirmé.',
            is_read=False
        )
        self.notif3 = Notification.objects.create(
            user=self.user,
            notification_type=NotificationType.PROJECT_APPROVED,
            title='Projet approuvé',
            body='Votre projet a été approuvé par notre équipe.',
            is_read=True
        )
        # Notification de l'autre utilisateur (ne doit PAS être visible)
        self.other_notif = Notification.objects.create(
            user=self.other_user,
            notification_type=NotificationType.SYSTEM,
            title='Notification autre user',
            body='Corps de la notification.',
            is_read=False
        )

    # ─── Tests d'accès ───────────────────────────────────────────────────────

    def test_list_unauthenticated(self):
        """Un utilisateur non authentifié reçoit 401."""
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_list_authenticated_success(self):
        """Un utilisateur authentifié voit ses notifications."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)

    def test_list_isolation_between_users(self):
        """Chaque utilisateur ne voit que ses propres notifications."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.list_url)
        ids = [n['id'] for n in response.data]
        self.assertNotIn(str(self.other_notif.id), ids)

    def test_list_contains_correct_fields(self):
        """La réponse contient les champs attendus."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.list_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        first = response.data[0]
        self.assertIn('id', first)
        self.assertIn('title', first)
        self.assertIn('body', first)
        self.assertIn('is_read', first)
        self.assertIn('type', first)

    def test_list_limit_parameter(self):
        """Le paramètre limit réduit le nombre de notifications retournées."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.list_url, {'limit': 1})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)


@override_settings(CACHES=OVERRIDE_CACHES, CHANNEL_LAYERS=OVERRIDE_CHANNEL_LAYERS)
class UnreadCountTests(APITestCase):
    """Tests du compteur de notifications non lues."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='count_user@test.com',
            password='StrongPw123!',
            role='investisseur',
            is_active=True
        )
        self.unread_url = reverse('notifications:unread_count')

        Notification.objects.create(
            user=self.user, notification_type=NotificationType.SYSTEM,
            title='N1', body='Corps 1', is_read=False
        )
        Notification.objects.create(
            user=self.user, notification_type=NotificationType.SYSTEM,
            title='N2', body='Corps 2', is_read=False
        )
        Notification.objects.create(
            user=self.user, notification_type=NotificationType.SYSTEM,
            title='N3', body='Corps 3', is_read=True   # Déjà lue
        )

    def test_unread_count_correct(self):
        """Le compteur renvoie le bon nombre de non-lues."""
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.unread_url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['unread_count'], 2)

    def test_unread_count_unauthenticated(self):
        """Un utilisateur non authentifié reçoit 401."""
        response = self.client.get(self.unread_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_unread_count_zero_when_all_read(self):
        """Le compteur est 0 quand toutes les notifications sont lues."""
        Notification.objects.filter(user=self.user).update(is_read=True)
        self.client.force_authenticate(user=self.user)
        response = self.client.get(self.unread_url)
        self.assertEqual(response.data['unread_count'], 0)


@override_settings(CACHES=OVERRIDE_CACHES, CHANNEL_LAYERS=OVERRIDE_CHANNEL_LAYERS)
class MarkReadTests(APITestCase):
    """Tests du marquage des notifications comme lues."""

    def setUp(self):
        self.user = User.objects.create_user(
            email='markread_user@test.com',
            password='StrongPw123!',
            role='investisseur',
            is_active=True
        )
        self.mark_read_url = reverse('notifications:mark_read')

        self.n1 = Notification.objects.create(
            user=self.user, notification_type=NotificationType.SYSTEM,
            title='N1', body='Corps 1', is_read=False
        )
        self.n2 = Notification.objects.create(
            user=self.user, notification_type=NotificationType.SYSTEM,
            title='N2', body='Corps 2', is_read=False
        )

    def test_mark_single_read(self):
        """Marquer une notification spécifique comme lue via son ID."""
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.mark_read_url,
            {'ids': [str(self.n1.id)]},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.n1.refresh_from_db()
        self.assertTrue(self.n1.is_read)
        # L'autre reste non lue
        self.n2.refresh_from_db()
        self.assertFalse(self.n2.is_read)

    def test_mark_all_read(self):
        """Marquer toutes les notifications comme lues via le paramètre 'all'."""
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            self.mark_read_url,
            {'all': True},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.n1.refresh_from_db()
        self.n2.refresh_from_db()
        self.assertTrue(self.n1.is_read)
        self.assertTrue(self.n2.is_read)

    def test_mark_read_unauthenticated(self):
        """Un utilisateur non authentifié reçoit 401."""
        response = self.client.patch(
            self.mark_read_url,
            {'all': True},
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_mark_read_does_not_affect_other_users(self):
        """Marquer toutes les notifications ne modifie pas celles des autres."""
        other_user = User.objects.create_user(
            email='other_mark@test.com',
            password='StrongPw123!',
            role='porteur',
            is_active=True
        )
        other_notif = Notification.objects.create(
            user=other_user, notification_type=NotificationType.SYSTEM,
            title='Other N', body='Corps', is_read=False
        )

        self.client.force_authenticate(user=self.user)
        self.client.patch(self.mark_read_url, {'all': True}, format='json')

        other_notif.refresh_from_db()
        self.assertFalse(other_notif.is_read)
