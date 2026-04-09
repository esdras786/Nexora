"""
NEXORA — Projects Permissions
"""
from rest_framework import permissions
from .models import ProjectStatus

class IsProjectOwner(permissions.BasePermission):
    """
    Uniquement le porteur de projet peut effectuer l'action.
    """
    def has_object_permission(self, request, view, obj):
        return obj.owner == request.user


class IsProjectOwnerOrAdmin(permissions.BasePermission):
    """
    Le porteur de projet ou un Admin.
    """
    def has_object_permission(self, request, view, obj):
        return (obj.owner == request.user) or (request.user.role == 'admin')


class IsApprovedProject(permissions.BasePermission):
    """
    Permet l'accès (en lecture/investissement) uniquement si le projet est approuvé.
    Sauf si on est le propriétaire ou admin.
    """
    def has_object_permission(self, request, view, obj):
        if request.user.is_authenticated and (obj.owner == request.user or request.user.role == 'admin'):
            return True
        return obj.status == ProjectStatus.APPROVED
