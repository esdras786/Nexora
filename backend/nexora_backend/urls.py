"""
NEXORA — Django URL Configuration principale
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from healthcheck import healthcheck
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

urlpatterns = [
    # Admin Django natif
    path('admin/', admin.site.urls),

    # Docs OpenAPI / Swagger
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),

    # Health Check (Railway/Render readiness probe)
    path('api/health/', healthcheck, name='healthcheck'),

    # API v1
    path('api/v1/auth/',          include('apps.authentication.urls')),
    path('api/v1/projects/',      include('apps.projects.urls')),
    path('api/v1/investments/',   include('apps.investments.urls')),
    path('api/v1/messages/',      include('apps.messaging.urls')),
    path('api/v1/notifications/', include('apps.notifications.urls')),
    path('api/v1/admin-panel/',   include('apps.admin_panel.urls')),
    
    # Webhooks externes
    path(
        'api/webhooks/stripe/', 
        getattr(__import__('apps.investments.views', fromlist=['StripeWebhookView']), 'StripeWebhookView').as_view()
    ),
]

# Debug toolbar en développement
if settings.DEBUG:
    try:
        import debug_toolbar
        urlpatterns += [path('__debug__/', include(debug_toolbar.urls))]
    except ImportError:
        pass
