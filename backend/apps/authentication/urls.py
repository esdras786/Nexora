"""
NEXORA — Authentication URLs
"""
from django.urls import path
from .views import (
    RegisterView,
    LoginView,
    CustomTokenRefreshView,
    LogoutView,
    VerifyEmailView,
    ForgotPasswordView,
    ResetPasswordView,
    DashboardPorteurStatsView,
    DashboardInvestisseurStatsView,
    UserProfileView,
    PublicProfileView,
    UpdateAvatarView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('refresh/', CustomTokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('verify-email/<str:token>/', VerifyEmailView.as_view(), name='verify_email'),
    path('forgot-password/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('reset-password/', ResetPasswordView.as_view(), name='reset_password'),
    path('dashboard/porteur/', DashboardPorteurStatsView.as_view(), name='dashboard_porteur'),
    path('dashboard/investisseur/', DashboardInvestisseurStatsView.as_view(), name='dashboard_investisseur'),
    path('users/me/', UserProfileView.as_view(), name='user_profile'),
    path('users/me/avatar/', UpdateAvatarView.as_view(), name='update_avatar'),
    path('users/<str:pk>/profile/', PublicProfileView.as_view(), name='public_profile'),
]