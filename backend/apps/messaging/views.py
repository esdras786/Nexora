"""
NEXORA — Messaging APIs (Fallback and Loaders)
"""
from rest_framework import views, status, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Conversation, Message
from django.db.models import Count, Q
from django.utils import timezone

class ConversationsListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        conversations = Conversation.objects.filter(participants=request.user).order_by('-updated_at')
        
        data = []
        for conv in conversations:
            interlocuteur = conv.participants.exclude(id=request.user.id).first()
            if not interlocuteur: continue
            
            last_msg = conv.last_message
            unread_count = conv.messages.filter(receiver=request.user, is_read=False).count()
            
            data.append({
                "id": str(conv.id),
                "interlocuteur": {
                    "id": str(interlocuteur.id),
                    "full_name": interlocuteur.full_name,
                    "first_name": interlocuteur.first_name,
                    "avatar": "https://api.dicebear.com/6.x/initials/svg?seed=" + interlocuteur.full_name # mock
                },
                "project": {
                    "id": str(conv.project.id) if conv.project else None,
                    "title": conv.project.title if conv.project else None
                },
                "last_message": {
                    "content": last_msg.content if last_msg else None,
                    "created_at": last_msg.created_at if last_msg else None,
                    "sender_id": str(last_msg.sender.id) if last_msg else None
                },
                "unread_count": unread_count,
                "updated_at": conv.updated_at
            })
        return Response(data)


class MessagesView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, conversation_id):
        try:
            conv = Conversation.objects.get(id=conversation_id, participants=request.user)
            messages = conv.messages.all().order_by('created_at') # Chronologique
            
            data = [{
                "id": str(m.id),
                "sender_id": str(m.sender.id),
                "content": m.content,
                "is_read": m.is_read,
                "created_at": m.created_at
            } for m in messages]
            
            return Response(data)
        except Conversation.DoesNotExist:
            return Response(status=404)

    def post(self, request, conversation_id):
        # Fallback pour le HTTP POST
        try:
            conv = Conversation.objects.get(id=conversation_id, participants=request.user)
            interlocuteur = conv.participants.exclude(id=request.user.id).first()
            
            msg = Message.objects.create(
                conversation=conv,
                sender=request.user,
                receiver=interlocuteur,
                project=conv.project,
                content=request.data.get('content', '')
            )
            conv.updated_at = msg.created_at
            conv.save()
            return Response({"success": True, "message_id": msg.id})
        except Exception:
             return Response(status=400)


class MarkReadView(views.APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        msg_ids = request.data.get('message_ids', [])
        Message.objects.filter(id__in=msg_ids, receiver=request.user).update(is_read=True, read_at=timezone.now())
        return Response({"success": True})


class UnreadCountView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Message.objects.filter(receiver=request.user, is_read=False).count()
        return Response({"unread_count": count})
