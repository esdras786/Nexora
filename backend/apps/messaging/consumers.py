import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from urllib.parse import parse_qs

# Remarque : un vrai système parserait dynamiquement le JWT via un middleware Django Channels,
# ici on simule la logique pour le MVP.
User = get_user_model()

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        # 1. Analyser le token depuis les query parameters
        query_params = parse_qs(self.scope['query_string'].decode())
        token = query_params.get('token', [None])[0]

        if not token:
            await self.close()
            return

        # 2. Authentification (Mock verification pour MVP)
        self.user = await self.get_user_from_token(token)
        
        if not self.user:
            await self.close()
            return

        self.room_group_name = f'chat_{self.user.id}'

        # 3. Rejoindre le groupe correspondant à l'utilisateur
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, 'room_group_name'):
            await self.channel_layer.group_discard(
                self.room_group_name,
                self.channel_name
            )

    async def receive(self, text_data):
        data = json.loads(text_data)
        action = data.get('type')

        if action == 'message':
            receiver_id = data.get('receiver_id')
            project_id = data.get('project_id')
            content = data.get('content')

            if str(self.user.id) == str(receiver_id):
                return # Impossible de s'écrire à soi-même

            # Sauvegarder en BDD
            saved_msg = await self.save_message(receiver_id, project_id, content)

            # Envoyer au destinataire s'il est connecté
            receiver_group_name = f'chat_{receiver_id}'
            await self.channel_layer.group_send(
                receiver_group_name,
                {
                    'type': 'chat_message',
                    'message': saved_msg
                }
            )
            
            # Et on renvoie à l'expéditeur pour confirmation locale
            await self.send(text_data=json.dumps({
                'type': 'message_ack',
                'message': saved_msg
            }))
            
        elif action == 'read_receipt':
            message_ids = data.get('message_ids', [])
            await self.mark_messages_read(message_ids)

        elif action == 'typing':
            receiver_id = data.get('receiver_id')
            await self.channel_layer.group_send(
                f'chat_{receiver_id}',
                {
                    'type': 'chat_typing',
                    'sender_id': str(self.user.id)
                }
            )

    # Handlers des events du Channel Layer
    async def chat_message(self, event):
        await self.send(text_data=json.dumps({
            'type': 'new_message',
            'message': event['message']
        }))

    async def chat_typing(self, event):
        await self.send(text_data=json.dumps({
            'type': 'typing_indicator',
            'sender_id': event['sender_id']
        }))

    async def push_notification(self, event):
        await self.send(text_data=json.dumps({
            'type': 'new_notification',
            'notification': event['notification']
        }))

    # --- Utilitaires BDD (database_sync_to_async) ---
    @database_sync_to_async
    def get_user_from_token(self, token):
        # NORMALEMENT: Decode JWT et user_id. 
        # Pour le MVP testabilité: le token peut être l'ID (ou on récup un admin hardcodé)
        from rest_framework_simplejwt.tokens import AccessToken
        try:
            access_token = AccessToken(token)
            user_id = access_token.get('user_id')
            return User.objects.get(id=user_id)
        except Exception:
            return None

    @database_sync_to_async
    def save_message(self, receiver_id, project_id, content):
        from .models import Message, Conversation
        from apps.projects.models import Project
        from apps.notifications.models import Notification, NotificationType

        receiver = User.objects.get(id=receiver_id)
        project = Project.objects.get(id=project_id) if project_id else None
        
        # Trouver ou créer une conversation pour ce binôme + projet
        conv = Conversation.objects.filter(participants=self.user).filter(participants=receiver).first()
        if not conv:
            conv = Conversation.objects.create(project=project)
            conv.participants.add(self.user, receiver)

        msg = Message.objects.create(
            conversation=conv,
            sender=self.user,
            receiver=receiver,
            project=project,
            content=content
        )
        conv.updated_at = msg.created_at
        conv.save()

        # Notification asynchrone (si on voulait, on vérifierait si le user est offline)
        Notification.objects.create(
            user=receiver, type=NotificationType.MESSAGE,
            title=f"Nouveau message de {self.user.first_name}",
            message=content[:50] + '...',
            entity_id=str(conv.id)
        )

        return {
            'id': str(msg.id),
            'conversation_id': str(conv.id),
            'sender_id': str(msg.sender.id),
            'content': msg.content,
            'created_at': msg.created_at.isoformat()
        }

    @database_sync_to_async
    def mark_messages_read(self, message_ids):
        from .models import Message
        from django.utils import timezone
        Message.objects.filter(id__in=message_ids, receiver=self.user).update(is_read=True, read_at=timezone.now())
