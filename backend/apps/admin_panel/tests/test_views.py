from rest_framework.test import APITestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from django.test import override_settings

User = get_user_model()

@override_settings(CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}})
class AdminTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_superuser(email='admin@test.com', password='pw', role='admin')
        self.user = User.objects.create_user(email='user@test.com', password='pw', role='porteur')

    def test_admin_stats(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin_panel:stats')
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_admin_stats_forbidden(self):
        self.client.force_authenticate(user=self.user)
        url = reverse('admin_panel:stats')
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_projects_queue(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin_panel:project-queue')
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_admin_users(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin_panel:users')
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)

    def test_admin_transactions(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin_panel:transactions')
        resp = self.client.get(url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
