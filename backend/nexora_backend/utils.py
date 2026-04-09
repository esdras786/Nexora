"""
NEXORA — Custom Exception Handler & Utilities
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Handler d'exceptions personnalisé pour une réponse JSON uniforme.
    Format : { "error": true, "message": "...", "details": {...} }
    """
    response = exception_handler(exc, context)

    if response is not None:
        error_detail = response.data
        # Aplatir les erreurs de validation
        message = _flatten_errors(error_detail)

        response.data = {
            'error': True,
            'message': message,
            'details': error_detail,
            'status_code': response.status_code,
        }
    else:
        # Erreur 500 non gérée
        logger.exception("Unhandled server error", exc_info=exc)
        response = Response(
            {
                'error': True,
                'message': 'Une erreur interne est survenue.',
                'status_code': 500,
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    return response


def _flatten_errors(error_data):
    """Extrait le premier message d'erreur lisible."""
    if isinstance(error_data, dict):
        for key, value in error_data.items():
            if key == 'detail':
                return str(value)
            result = _flatten_errors(value)
            if result:
                return result
    elif isinstance(error_data, list):
        for item in error_data:
            result = _flatten_errors(item)
            if result:
                return result
    elif isinstance(error_data, str):
        return error_data
    return 'Une erreur est survenue.'
