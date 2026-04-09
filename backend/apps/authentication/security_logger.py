"""
NEXORA — Security Logger
"""
import logging
import json
from django.utils import timezone

logger = logging.getLogger('security')
logger.setLevel(logging.INFO)

# File handler
handler = logging.FileHandler('security.log')
handler.setFormatter(logging.Formatter('%(asctime)s - %(message)s'))
logger.addHandler(handler)

class SecurityLogger:
    @staticmethod
    def _ip(request):
        # Pour récupérer l'IP propre même derrière proxy
        return request.META.get('HTTP_X_FORWARDED_FOR', request.META.get('REMOTE_ADDR', ''))

    @staticmethod
    def _ua(request):
        return request.META.get('HTTP_USER_AGENT', '')

    @staticmethod
    def log_success_login(request, user):
        logger.info(json.dumps({
            "event": "LOGIN_SUCCESS",
            "user_id": str(user.id),
            "email": user.email,
            "ip": SecurityLogger._ip(request),
            "user_agent": SecurityLogger._ua(request)
        }))

    @staticmethod
    def log_failed_login(request, email, nb_attempts=1):
        logger.warning(json.dumps({
            "event": "LOGIN_FAILED",
            "email": email,
            "ip": SecurityLogger._ip(request),
            "user_agent": SecurityLogger._ua(request),
            "nb_attempts": nb_attempts
        }))

    @staticmethod
    def log_password_change(request, user):
        logger.info(json.dumps({
            "event": "PASSWORD_CHANGED",
            "user_id": str(user.id),
            "ip": SecurityLogger._ip(request)
        }))

    @staticmethod
    def log_admin_action(request, admin_user, action_type, target_id):
        logger.info(json.dumps({
            "event": "ADMIN_ACTION",
            "action": action_type,
            "admin_id": str(admin_user.id),
            "target_id": str(target_id),
            "ip": SecurityLogger._ip(request)
        }))

    @staticmethod
    def log_payment_processed(request, user, amount, project_id, status):
        logger.info(json.dumps({
            "event": "PAYMENT_PROCESSED",
            "status": status,
            "user_id": str(user.id) if user else "WEBHOOK",
            "amount": amount,
            "project_id": str(project_id),
            "ip": SecurityLogger._ip(request)
        }))
