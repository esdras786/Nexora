"""
NEXORA — Projects URLs
"""
from django.urls import path
from .views import (
    ProjectListCreateView,
    ProjectDetailView,
    ProjectUpdateView,
    ProjectSubmitView,
    ProjectUpdateCampaignView,
    ProjectInvestorsView,
    AdminProjectStatusView,
    ToggleFavoriteView,
)

app_name = 'projects'

urlpatterns = [
    # API Principale
    path('', ProjectListCreateView.as_view(), name='list-create'),

    # Favoris — AVANT les routes <str:id>/ pour éviter les conflits
    path('favorites/', ToggleFavoriteView.as_view(), name='favorites-list'),

    path('<str:id>/', ProjectDetailView.as_view(), name='detail'),
    path('<str:id>/update/', ProjectUpdateView.as_view(), name='update'),
    path('<str:id>/submit/', ProjectSubmitView.as_view(), name='submit'),
    path('<str:id>/updates/', ProjectUpdateCampaignView.as_view(), name='campaign-updates'),
    path('<str:id>/investors/', ProjectInvestorsView.as_view(), name='investors'),
    path('<uuid:project_id>/favorite/', ToggleFavoriteView.as_view(), name='toggle-favorite'),

    # Routes Admin Exceptionnelles
    path('admin/<str:id>/status/', AdminProjectStatusView.as_view(), name='admin-status'),
]

