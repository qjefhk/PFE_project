from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import UtilisateurViewSet, UniversiteViewSet, OffreViewSet, CandidatureViewSet, ConseilViewSet, FiliereViewSet, FavoriteViewSet, NotificationViewSet, RegisterView, MyTokenObtainPairView, admin_session_login, admin_session_status, AdminRegisterView, get_current_user
from rest_framework_simplejwt.views import (
    TokenRefreshView,
)

router = DefaultRouter()
router.register(r'utilisateurs', UtilisateurViewSet)
router.register(r'universites', UniversiteViewSet)
router.register(r'programs', FiliereViewSet)
router.register(r'offres', OffreViewSet)
router.register(r'candidatures', CandidatureViewSet)
router.register(r'favorites', FavoriteViewSet)
router.register(r'notifications', NotificationViewSet)
router.register(r'conseils', ConseilViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('register/', RegisterView.as_view(), name='register'),
    path('token/', MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('me/', get_current_user, name='get_current_user'),
    path('admin-login/', admin_session_login, name='admin_session_login'),
    path('admin-status/', admin_session_status, name='admin_session_status'),
    path('admin-register/', AdminRegisterView.as_view(), name='admin_register'),
]
