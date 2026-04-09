from rest_framework.test import APITestCase
from django.urls import reverse
from django.contrib.auth import get_user_model
from rest_framework import status
from apps.projects.models import Project
from django.test import override_settings

User = get_user_model()

@override_settings(CACHES={'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}})
class ProjectTests(APITestCase):
    def setUp(self):
        self.porteur = User.objects.create_user(email='porteur@test.com', password='pw1', role='porteur')
        self.investisseur = User.objects.create_user(email='invest@test.com', password='pw2', role='investisseur')
        self.admin = User.objects.create_superuser(email='admin@test.com', password='pw3')
        
        self.list_url = reverse('projects:list-create')
        
        self.project_data = {
            "title": "My Test Project",
            "description_short": "A short innovative test project.",
            "description_long": "Detailed description of the innovative test project.",
            "target_amount": 50000,
            "duration_days": 30,
            "sector": "AI_TECH",
            "stage": "Amorçage",
            "tiers": [{"title": "Palier 1", "amount": 100, "description": "Contrepartie 1"}]
        }

    def test_create_project_porteur(self):
        self.client.force_authenticate(user=self.porteur)
        response = self.client.post(self.list_url, self.project_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'DRAFT')

    def test_create_project_investisseur(self):
        self.client.force_authenticate(user=self.investisseur)
        response = self.client.post(self.list_url, self.project_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_project_unauthenticated(self):
        response = self.client.post(self.list_url, self.project_data, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        
    def test_submit_project_complete(self):
        self.client.force_authenticate(user=self.porteur)
        # Create draft
        resp = self.client.post(self.list_url, self.project_data, format='json')
        project_id = resp.data['id']
        
        # Submit
        submit_url = reverse('projects:submit', kwargs={'id': project_id})
        resp_submit = self.client.post(submit_url)
        self.assertEqual(resp_submit.status_code, status.HTTP_200_OK)
        self.assertEqual(resp_submit.data['status'], 'SUBMITTED')

    def test_admin_approve_project(self):
        project = Project.objects.create(owner=self.porteur, title="Test", status="SUBMITTED", sector="AI_TECH", target_amount=1000)
        self.client.force_authenticate(user=self.admin)
        
        approve_url = reverse('admin_panel:project-status', kwargs={'pk': project.id})
        resp = self.client.patch(approve_url, {'status': 'APPROVED'})
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        project.refresh_from_db()
        self.assertEqual(project.status, 'APPROVED')

    def test_admin_reject_project(self):
        project = Project.objects.create(owner=self.porteur, title="Test", status="SUBMITTED", sector="AI_TECH", target_amount=1000)
        self.client.force_authenticate(user=self.admin)
        
        reject_url = reverse('admin_panel:project-status', kwargs={'pk': project.id})
        resp = self.client.patch(reject_url, {'status': 'REJECTED', 'rejection_reason': 'Not viable'})
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        project.refresh_from_db()
        self.assertEqual(project.status, 'REJECTED')
        
    def test_public_list_only_approved(self):
        # On supprime les autres projets potentiels pour éviter les interférences de DB dans run pytest manuel SQLite
        Project.objects.all().delete()
        Project.objects.create(owner=self.porteur, title="Approved Proj", status="APPROVED", sector="AI_TECH", target_amount=1000)
        Project.objects.create(owner=self.porteur, title="Draft Proj", status="DRAFT", sector="AI_TECH", target_amount=1000)
        
        resp = self.client.get(self.list_url)
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        # On vérifie seulement selon le title pour être robuste face aux artifacts DB
        results = resp.data.get('results', resp.data) if isinstance(resp.data, dict) else resp.data
        titles = [p['title'] for p in results]
        self.assertTrue(any(t == "Approved Proj" for t in titles))
        self.assertFalse(any(t == "Draft Proj" for t in titles))

    def test_get_project_not_found(self):
        url = reverse('projects:detail', kwargs={'pk': '00000000-0000-0000-0000-000000000000'})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_submit_project_not_found(self):
        self.client.force_authenticate(user=self.porteur)
        submit_url = reverse('projects:submit', kwargs={'id': '00000000-0000-0000-0000-000000000000'})
        resp = self.client.post(submit_url)
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)

    def test_admin_approve_not_found(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin_panel:project-status', kwargs={'pk': '00000000-0000-0000-0000-000000000000'})
        resp = self.client.patch(url, {'status': 'APPROVED'})
        self.assertEqual(resp.status_code, status.HTTP_404_NOT_FOUND)

    def test_create_project_invalid_data(self):
        self.client.force_authenticate(user=self.porteur)
        response = self.client.post(self.list_url, {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
