"""
NEXORA — Notifications APIs
"""
from rest_framework import views, generics
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Notification
from django.utils import timezone

class NotificationsListView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        limit = int(request.query_params.get('limit', 20))
        notifications = Notification.objects.filter(user=request.user).order_by('-created_at')[:limit]
        
        data = [{
            "id": str(n.id),
            "type": n.notification_type,
            "title": n.title,
            "body": n.body,
            "is_read": n.is_read,
            "created_at": n.created_at,
            "action_url": n.action_url
        } for n in notifications]
        
        return Response(data)


class MarkReadView(views.APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request):
        mark_all = request.data.get('all', False)
        if mark_all:
            Notification.objects.filter(user=request.user, is_read=False).update(is_read=True, read_at=timezone.now())
        else:
            ids = request.data.get('ids', [])
            Notification.objects.filter(id__in=ids, user=request.user).update(is_read=True, read_at=timezone.now())
        return Response({"success": True})


class UnreadCountView(views.APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        count = Notification.objects.filter(user=request.user, is_read=False).count()
        return Response({"unread_count": count})
