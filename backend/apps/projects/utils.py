"""
NEXORA — Projects Utilities
"""
import uuid
from django.utils.text import slugify
from django.utils import timezone


def generate_unique_slug(title, model_class):
    """
    Génère un slug unique à partir du titre. Si collision, ajoute un short UUID.
    """
    base_slug = slugify(title)
    slug = base_slug
    counter = 1
    
    while model_class.objects.filter(slug=slug).exists():
        short_uuid = str(uuid.uuid4())[:8]
        slug = f"{base_slug}-{short_uuid}"
    
    return slug


def calculate_progress(raised, target):
    """
    Retourne le pourcentage de progression (0-100).
    """
    if target == 0:
        return 0
    return round((float(raised) / float(target)) * 100, 1)


def calculate_days_remaining(end_date):
    """
    Retourne le nombre de jours restants. Si passé, retourne 0.
    Si pas de end_date, retourne None.
    """
    if not end_date:
        return None
        
    today = timezone.now().date()
    delta = (end_date - today).days
    
    return max(0, delta)


def check_expired_projects():
    """
    Mock d'une tâche Cron/Celery destinée à flagger les projets expirés.
    """
    from .models import Project, ProjectStatus
    
    today = timezone.now().date()
    expired_projects = Project.objects.filter(
        status=ProjectStatus.APPROVED,
        end_date__lt=today
    )
    count = expired_projects.update(status=ProjectStatus.EXPIRED)
    return count
