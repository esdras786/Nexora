"""
NEXORA — Notifications Services
"""
import json
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from .models import Notification

def create_notification(user, notification_type, title, body, entity_id=None, entity_type=None, action_url=None):
    """
    Crée une notification en BDD et la pousse via WebSocket (si le user est connecté).
    """
    notif = Notification.objects.create(
        user=user,
        notification_type=notification_type,
        title=title,
        body=body,
        entity_id=entity_id,
        entity_type=entity_type,
        action_url=action_url
    )

    # Pusher la notif via WebSocket
    channel_layer = get_channel_layer()
    if channel_layer:
        group_name = f'chat_{user.id}' # On réutilise les channels personnels existants (MVP)
        async_to_sync(channel_layer.group_send)(
            group_name,
            {
                'type': 'push_notification',
                'notification': {
                    'id': str(notif.id),
                    'type': notif.notification_type,
                    'title': notif.title,
                    'body': notif.body,
                    'is_read': notif.is_read,
                    'created_at': notif.created_at.isoformat()
                }
            }
        )
    return notif

def send_email_notification(user, subject, template_name, context):
    """
    Envoie un email HTML formaté.
    """
    # En MVP, on pourrait mocker celà. Si on l'implémente:
    try:
        html_content = render_to_string(f'notifications/email_templates/{template_name}.html', context)
        text_content = render_to_string(f'notifications/email_templates/{template_name}.txt', context)
        
        msg = EmailMultiAlternatives(subject, text_content, settings.DEFAULT_FROM_EMAIL, [user.email])
        msg.attach_alternative(html_content, "text/html")
        msg.send()
        return True
    except Exception as e:
        print(f"Erreur d'envoi d'email à {user.email}:", e)
        return False
