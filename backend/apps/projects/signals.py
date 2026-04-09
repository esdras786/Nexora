"""
NEXORA — Projects Signals
"""
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver
from .models import Project, ProjectStatus, ProjectUpdate
from apps.notifications.models import Notification, NotificationType

@receiver(pre_save, sender=Project)
def capture_old_status(sender, instance, **kwargs):
    if instance.pk:
        try:
            old_instance = Project.objects.get(pk=instance.pk)
            instance._old_status = old_instance.status
        except Project.DoesNotExist:
            instance._old_status = None
    else:
        instance._old_status = None


@receiver(post_save, sender=Project)
def handle_project_status_changes(sender, instance, created, **kwargs):
    old_status = getattr(instance, '_old_status', None)

    # Status Changed to APPROVED
    if old_status != ProjectStatus.APPROVED and instance.status == ProjectStatus.APPROVED:
        # Notif porteur
        Notification.objects.create(
            user=instance.owner,
            notification_type=NotificationType.SYSTEM,
            title="Projet Approuvé ! 🎉",
            body=f"Votre projet '{instance.title}' a été validé et est maintenant public.",
            entity_id=str(instance.id),
            action_url=f"/projets/{instance.slug}"
        )
        # Ici en prod, on enverrait aussi un Email au porteur

    # Status Changed to REJECTED
    elif old_status != ProjectStatus.REJECTED and instance.status == ProjectStatus.REJECTED:
        reason = instance.rejection_reason or "Non spécifié."
        Notification.objects.create(
            user=instance.owner,
            notification_type=NotificationType.SYSTEM,
            title="Projet Refusé",
            body=f"Votre projet '{instance.title}' nécessite des modifications : {reason}",
            entity_id=str(instance.id)
        )

    # Status Changed to COMPLETED
    elif old_status != ProjectStatus.COMPLETED and instance.status == ProjectStatus.COMPLETED:
        Notification.objects.create(
            user=instance.owner,
            notification_type=NotificationType.SYSTEM,
            title="Objectif Atteint ! 🎯",
            body=f"Félicitations ! Votre projet '{instance.title}' a atteint 100% de son objectif de {instance.target_amount}€ !",
            entity_id=str(instance.id)
        )
        # TODO: Notifier tous les investisseurs du succès
        
    # Vérification automatique si objectif atteint après mise à jour du raised_amount (via transactions en général)
    if not created and instance.status == ProjectStatus.APPROVED:
        if float(instance.raised_amount) >= float(instance.target_amount):
            # Attention, si on fait un save direct dans post_save cela peut déclencher une boucle infinie 
            # sans garde fou ou un signal. On met à jour directement le champ.
            Project.objects.filter(pk=instance.pk).update(status=ProjectStatus.COMPLETED)
            # Re-déclenche notification
            Notification.objects.create(
                user=instance.owner,
                notification_type=NotificationType.SYSTEM,
                title="Objectif Atteint ! 🎯",
                body=f"Félicitations ! Votre projet '{instance.title}' a atteint 100% de son objectif de {instance.target_amount}€ !",
                entity_id=str(instance.id)
            )


@receiver(post_save, sender=ProjectUpdate)
def handle_project_update_notifications(sender, instance, created, **kwargs):
    if created and instance.is_published:
        project = instance.project
        # Logique pour obtenir tous les investisseurs uniques (mock pour le moment, à adapter selon Investments app)
        if hasattr(project, 'investments'):
            investors = list(
                project.investments.filter(status='CONFIRMED')
                .values_list('investor_id', flat=True)
                .distinct()
            )
            
            notifications = []
            for investor_id in investors:
                notifications.append(
                    Notification(
                        user_id=investor_id,
                        notification_type=NotificationType.PROJECT_UPDATE,
                        title=f"Nouvelle mise à jour: {project.title}",
                        body=f"{instance.author.first_name} a publié une mise à jour : {instance.title}",
                        entity_id=str(project.id),
                        action_url=f"/projets/{project.slug}/updates"
                    )
                )
            Notification.objects.bulk_create(notifications)
