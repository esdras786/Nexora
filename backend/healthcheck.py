"""
NEXORA — Healthcheck View
Endpoint : GET /api/health/
Utilisé par Railway / Render / Kubernetes comme readiness probe.
"""
from django.utils import timezone
from django.http import JsonResponse
from django.db import connection
from django.core.cache import cache
import sys


def healthcheck(request):
    """
    Retourne l'état de santé global de la plateforme :
    - Base de données PostgreSQL
    - Cache Redis
    - Version de l'application
    - Timestamp ISO 8601

    Réponse HTTP 200 si healthy, 503 si dégradé.
    """
    checks = {}

    # ── Vérification Base de données ─────────────────────
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1;")
        checks['database'] = 'connected'
    except Exception as e:
        checks['database'] = f'error: {type(e).__name__}'

    # ── Vérification Redis / Cache ────────────────────────
    try:
        cache.set('_health_probe', 'ok', timeout=5)
        result = cache.get('_health_probe')
        checks['redis'] = 'connected' if result == 'ok' else 'error: read mismatch'
    except Exception as e:
        checks['redis'] = f'error: {type(e).__name__}'

    # ── Statut global ─────────────────────────────────────
    all_healthy = all(v == 'connected' for v in checks.values())
    status = 'healthy' if all_healthy else 'degraded'
    http_status = 200 if all_healthy else 503

    payload = {
        'status': status,
        'version': '1.0.0',
        'python': sys.version.split(' ')[0],
        **checks,
        'timestamp': timezone.now().isoformat(),
    }

    return JsonResponse(payload, status=http_status)
