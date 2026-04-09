"""
NEXORA — Projects Views
"""
from rest_framework import generics, status, views, viewsets
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.filters import SearchFilter, OrderingFilter
from django_filters.rest_framework import DjangoFilterBackend
import django_filters
from django.db.models import Q
from django.utils import timezone

from .models import Project, ProjectStatus, Tier, ProjectUpdate, ProjectFavorite
from .serializers import (
    ProjectListSerializer, ProjectDetailSerializer, 
    CreateProjectSerializer, UpdateProjectSerializer,
    ProjectUpdateSerializer
)
from .permissions import IsProjectOwner, IsProjectOwnerOrAdmin, IsApprovedProject
from apps.notifications.models import Notification, NotificationType


class ProjectFilter(django_filters.FilterSet):
    min_amount = django_filters.NumberFilter(field_name="target_amount", lookup_expr='gte')
    max_amount = django_filters.NumberFilter(field_name="target_amount", lookup_expr='lte')
    sector = django_filters.CharFilter(method='filter_by_sector')
    days_remaining = django_filters.NumberFilter(method='filter_days_remaining')

    class Meta:
        model = Project
        fields = ['status', 'sector', 'min_amount', 'max_amount']

    def filter_by_sector(self, queryset, name, value):
        sectors = value.split(',')
        return queryset.filter(sector__in=sectors)

    def filter_days_remaining(self, queryset, name, value):
        target_date = timezone.now().date() + timezone.timedelta(days=int(value))
        return queryset.filter(end_date__lte=target_date, end_date__gte=timezone.now().date())


class ProjectListCreateView(generics.ListCreateAPIView):
    """
    GET: Liste les projets avec filtres (Public).
    POST: Crée un projet (Porteur).
    """
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_class = ProjectFilter
    search_fields = ['title', 'description_short', 'owner__first_name', 'owner__last_name']
    ordering_fields = ['raised_amount', 'created_at', 'end_date']
    ordering = ['-created_at']

    def get_queryset(self):
        qs = Project.objects.all()
        # Si anonyme ou investisseur, forcer le statut APPROVED
        if not self.request.user.is_authenticated or self.request.user.role == 'investisseur':
            # On laisse passer DRAFT si filtre explicite public ? Non, on force APPROVED.
            return qs.filter(status=ProjectStatus.APPROVED)
        
        # Si porteur, il peut voir tous les APPROVED + ses propres DRAFT/SUBMITTED etc
        if self.request.user.role == 'porteur':
            return qs.filter(Q(status=ProjectStatus.APPROVED) | Q(owner=self.request.user))
            
        # Si admin, il voit tout
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CreateProjectSerializer
        return ProjectListSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsAuthenticated()] # Uniquement auth (porteurs idéalement)
        return [AllowAny()]

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user, status=ProjectStatus.DRAFT)


class ProjectDetailView(generics.RetrieveAPIView):
    """
    Récupère le détail d'un projet par son ID ou SLUG.
    """
    queryset = Project.objects.all()
    serializer_class = ProjectDetailSerializer
    permission_classes = [AllowAny]
    lookup_field = 'id'

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_field)
        # Gestion hybride Slug / UUID
        try:
            import uuid
            uuid.UUID(lookup)
            return Project.objects.get(id=lookup)
        except ValueError:
            return Project.objects.get(slug=lookup)


class ProjectUpdateView(generics.UpdateAPIView):
    """
    Patch un projet existant (DRAFT only).
    """
    queryset = Project.objects.all()
    serializer_class = UpdateProjectSerializer
    permission_classes = [IsAuthenticated, IsProjectOwner]
    
    def perform_update(self, serializer):
        if serializer.instance.status != ProjectStatus.DRAFT:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Seuls les projets en brouillon peuvent être modifiés directement.")
        serializer.save()


class ProjectSubmitView(views.APIView):
    """
    Soumission d'un projet brouillon pour revue.
    """
    permission_classes = [IsAuthenticated, IsProjectOwner]

    def post(self, request, id):
        try:
            project = Project.objects.get(id=id)
        except Project.DoesNotExist:
            return Response({"error": "Projet non trouvé."}, status=status.HTTP_404_NOT_FOUND)

        self.check_object_permissions(request, project)

        if project.status != ProjectStatus.DRAFT:
            return Response({"error": "Le projet n'est pas en statut DRAFT."}, status=status.HTTP_400_BAD_REQUEST)
            
        if not project.tiers.exists():
            return Response({"error": "Le projet doit avoir au moins un palier (Tier)."}, status=status.HTTP_400_BAD_REQUEST)

        # Passer le projet en revue
        project.status = ProjectStatus.SUBMITTED
        project.save()

        # Notifier les admins virtuellement
        Notification.objects.create(
            user=project.owner, # Ici un admin en vrai
            type=NotificationType.SYSTEM,
            title="Nouveau projet à revoir",
            message=f"Le projet '{project.title}' a été soumis pour revue.",
            entity_id=str(project.id)
        )

        return Response({"message": "Projet soumis avec succès."}, status=status.HTTP_200_OK)


class ProjectUpdateCampaignView(generics.CreateAPIView):
    """
    Ajout d'une actualité (ProjectUpdate).
    """
    serializer_class = ProjectUpdateSerializer
    permission_classes = [IsAuthenticated, IsProjectOwner]

    def perform_create(self, serializer):
        project_id = self.kwargs.get('id')
        project = generics.get_object_or_404(Project, id=project_id)
        self.check_object_permissions(self.request, project)
        
        if project.status != ProjectStatus.APPROVED:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Vous ne pouvez publier des actualités que sur un projet approuvé.")
            
        serializer.save(project=project, author=self.request.user)


class ProjectInvestorsView(views.APIView):
    """
    Liste des investisseurs pour le porteur.
    """
    permission_classes = [IsAuthenticated, IsProjectOwner]

    def get(self, request, id):
        project = generics.get_object_or_404(Project, id=id)
        self.check_object_permissions(request, project)
        
        # Stub car la logique dépend de l'app `investments`
        data = [
             { "name": "Fake Investor", "amount": 5000, "date": timezone.now() }
        ]
        return Response({"investors": data})


class AdminProjectStatusView(views.APIView):
    """
    Validation / Refus Admin.
    """
    permission_classes = [IsAuthenticated]

    def patch(self, request, id):
        if request.user.role != 'admin':
            return Response({"error": "Droits admin requis."}, status=status.HTTP_403_FORBIDDEN)

        project = generics.get_object_or_404(Project, id=id)
        new_status = request.data.get('status')
        rejection_reason = request.data.get('rejection_reason', '')

        if new_status not in ['approved', 'rejected', 'under_review']:
            return Response({"error": "Statut invalide."}, status=status.HTTP_400_BAD_REQUEST)

        status_map = {
            'approved': ProjectStatus.APPROVED,
            'rejected': ProjectStatus.REJECTED,
            'under_review': ProjectStatus.UNDER_REVIEW
        }

        project.status = status_map[new_status]
        if new_status == 'rejected':
            project.rejection_reason = rejection_reason
            
        project.reviewed_by = request.user
        project.reviewed_at = timezone.now()
        project.save() # Les signals gèrent la notif et les envois d'emails

        return Response({"message": f"Projet passé en statut {new_status}."}, status=status.HTTP_200_OK)


class ToggleFavoriteView(views.APIView):
    """
    GET  /api/projects/favorites/         → Liste les favoris de l'utilisateur connecté
    POST /api/projects/<uuid>/favorite/   → Toggle favori (ajoute si absent, retire si présent)
    """
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Retourne la liste des projets favoris de l'utilisateur connecté."""
        favs = ProjectFavorite.objects.filter(
            user=request.user
        ).select_related('project')
        projects = [f.project for f in favs]
        serializer = ProjectListSerializer(projects, many=True, context={'request': request})
        return Response(serializer.data)

    def post(self, request, project_id):
        """Toggle un favori : ajoute si absent, retire si présent."""
        try:
            project = Project.objects.get(id=project_id, status='APPROVED')
        except Project.DoesNotExist:
            return Response({'error': 'Projet introuvable ou non approuvé.'}, status=404)

        fav, created = ProjectFavorite.objects.get_or_create(
            user=request.user,
            project=project
        )
        if not created:
            fav.delete()
            return Response({'favorited': False})
        return Response({'favorited': True}, status=status.HTTP_201_CREATED)
