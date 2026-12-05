from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    RegisterView,
    LoginView,
    ProfileView,
    CourseViewSet,
    LearningMaterialViewSet,
    EnrollmentViewSet,
    AdminDashboardStatsView
)

router = DefaultRouter()
router.register(r'courses', CourseViewSet, basename='course')
router.register(r'materials', LearningMaterialViewSet, basename='material')
router.register(r'enrollments', EnrollmentViewSet, basename='enrollment')

urlpatterns = [
    # Auth endpoints
    path('auth/register/', RegisterView.as_view(), name='auth-register'),
    path('auth/login/', LoginView.as_view(), name='auth-login'),
    path('auth/profile/', ProfileView.as_view(), name='auth-profile'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    # Admin Management Module endpoints
    path('admin/stats/', AdminDashboardStatsView.as_view(), name='admin-stats'),

    # Router endpoints (Courses, Materials, Enrollments)
    path('', include(router.urls)),
]
