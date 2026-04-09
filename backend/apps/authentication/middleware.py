"""
NEXORA — Rate Limiting Middleware
"""
import time
import logging
from django.core.cache import cache
from django.http import JsonResponse
from rest_framework import status

logger = logging.getLogger(__name__)

class CustomRateLimitMiddleware:
    """
    Middleware de limitation de taux personnalisé par IP.
    Endpoints Auth : 20 requêtes / minute
    Endpoints Publics : 100 requêtes / minute
    Si le cache (Redis) est indisponible, le rate limiting est désactivé
    silencieusement pour ne pas bloquer l'application.
    """
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        try:
            ip_address = self.get_client_ip(request)
            is_auth_endpoint = request.path.startswith('/api/v1/auth/')

            limit = 20 if is_auth_endpoint else 100
            period = 60  # secondes

            cache_key = f"rate_limit_{ip_address}_{'auth' if is_auth_endpoint else 'public'}"

            requests = cache.get(cache_key, [])
            now = time.time()

            # Filtre les requêtes antérieures à la période (1 min)
            requests = [req_time for req_time in requests if req_time > now - period]

            if len(requests) >= limit:
                return JsonResponse(
                    {
                        "error": True,
                        "message": "Trop de requêtes. Veuillez patienter avant de réessayer."
                    },
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                )

            requests.append(now)
            cache.set(cache_key, requests, timeout=period)

        except Exception:
            # Redis indisponible en dev → on laisse passer sans rate limiting
            logger.debug("Cache indisponible, rate limiting désactivé.")

        response = self.get_response(request)
        return response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0]
        return request.META.get('REMOTE_ADDR')