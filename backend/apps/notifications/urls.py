"""
NEXORA — Notifications URLs
"""
from django.urls import path
from .views import (
    NotificationsListView,
    MarkReadView,
    UnreadCountView
)

app_name = 'notifications'

urlpatterns = [
    path('', NotificationsListView.as_view(), name='list'),
    path('mark-read/', MarkReadView.as_view(), name='mark_read'),
    path('unread-count/', UnreadCountView.as_view(), name='unread_count'),
]
