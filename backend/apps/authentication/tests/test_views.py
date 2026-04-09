from rest_framework.test import APITestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from unittest.mock import patch
from django.test import override_settings

User = get_user_model()

@override_settings(CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}})

class AuthenticationTests(APITestCase):
    def setUp(self):
        self.register_url = reverse('register')
        self.login_url = reverse('login')
        self.user_data = {
            'email': 'test@example.com',
            'password': 'StrongPassword123!',
            'first_name': 'John',
            'last_name': 'Doe',
            'role': 'investisseur'
        }

    @patch('apps.authentication.views.send_html_email')
    def test_register_success(self, mock_send_email):
        response = self.client.post(self.register_url, self.user_data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(User.objects.filter(email='test@example.com').exists())
        self.assertTrue(mock_send_email.called)

    def test_register_duplicate_email(self):
        User.objects.create_user(email='test@example.com', password='password123')
        response = self.client.post(self.register_url, self.user_data)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data['details'])

    def test_register_weak_password(self):
        # Trop court
        data = self.user_data.copy()
        data['password'] = 'short'
        resp = self.client.post(self.register_url, data)
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', resp.data['details'])

        # Pas de majuscule
        data['password'] = 'strongpassword123!'
        resp = self.client.post(self.register_url, data)
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Pas de chiffre
        data['password'] = 'StrongPassword!'
        resp = self.client.post(self.register_url, data)
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Pas de spécial
        data['password'] = 'StrongPassword123'
        resp = self.client.post(self.register_url, data)
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_login_success(self):
        user = User.objects.create_user(email='test@example.com', password='StrongPassword123!')
        user.is_active = True
        user.email_verified = True
        user.save()

        response = self.client.post(self.login_url, {
            'email': 'test@example.com',
            'password': 'StrongPassword123!'
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_login_wrong_password(self):
        user = User.objects.create_user(email='test@example.com', password='StrongPassword123!')
        user.is_active = True
        user.email_verified = True
        user.save()
        response = self.client.post(self.login_url, {
            'email': 'test@example.com',
            'password': 'WrongPassword123!'
        })
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('message', response.data)

    def test_login_unverified_email(self):
        user = User.objects.create_user(email='test@example.com', password='StrongPassword123!')
        user.is_active = True
        user.save()
        # Note: default is_active is usually False in our custom manager, but assuming it blocks login
        response = self.client.post(self.login_url, {
            'email': 'test@example.com',
            'password': 'StrongPassword123!'
        })
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("Email non vérifié", str(response.data))

    @patch('apps.authentication.views.send_html_email')
    def test_forgot_password(self, mock_email):
        # We should get a 200 even if email does not exist (security precaution)
        forgot_url = reverse('forgot_password')
        response = self.client.post(forgot_url, {'email': 'doesnotexist@example.com'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
