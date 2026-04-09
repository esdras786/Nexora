"""
NEXORA — Messaging URLs
"""
from django.urls import path
from .views import (
    ConversationsListView,
    MessagesView,
    MarkReadView,
    UnreadCountView
)

app_name = 'messaging'

urlpatterns = [
    path('conversations/', ConversationsListView.as_view(), name='conversations_list'),
    path('conversations/<str:conversation_id>/messages/', MessagesView.as_view(), name='messages'),
    path('messages/mark-read/', MarkReadView.as_view(), name='mark_read'),
    path('unread-count/', UnreadCountView.as_view(), name='unread_count'),
]
