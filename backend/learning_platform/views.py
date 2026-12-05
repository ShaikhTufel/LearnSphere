from django.contrib.auth import authenticate
from django.db.models import Count, Q
from rest_framework import status, viewsets, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User, Course, LearningMaterial, Enrollment
from .serializers import (
    UserSerializer,
    RegisterSerializer,
    CourseSerializer,
    CourseDetailSerializer,
    LearningMaterialSerializer,
    EnrollmentSerializer
)
from .permissions import IsAdminOrReadOnly, IsAdminRole, IsOwnerOrAdmin


class RegisterView(APIView):
    """
    Register a new student or administrator account.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                "message": "Account registered successfully.",
                "user": UserSerializer(user).data,
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """
    Authenticate user via username (or email) and password, returning JWT tokens and user profile.
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username_or_email = request.data.get('username', '').strip()
        password = request.data.get('password', '')

        if not username_or_email or not password:
            return Response(
                {"detail": "Please provide both username/email and password."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Allow login via username or email
        user = authenticate(username=username_or_email, password=password)
        if not user:
            try:
                user_obj = User.objects.get(email__iexact=username_or_email)
                user = authenticate(username=user_obj.username, password=password)
            except (User.DoesNotExist, User.MultipleObjectsReturned):
                user = None

        if not user:
            return Response(
                {"detail": "Invalid credentials. Please verify your username and password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user.is_active:
            return Response(
                {"detail": "This account is inactive. Please contact your college administrator."},
                status=status.HTTP_403_FORBIDDEN
            )

        refresh = RefreshToken.for_user(user)
        return Response({
            "message": "Login successful.",
            "user": UserSerializer(user).data,
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        }, status=status.HTTP_200_OK)


class ProfileView(APIView):
    """
    Retrieve or update current authenticated user's profile.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CourseViewSet(viewsets.ModelViewSet):
    """
    Course Management ViewSet:
    - Public / Students: Read courses (list & details)
    - Admins: Create, Update, Delete courses
    """
    queryset = Course.objects.all().select_related('created_by')
    permission_classes = [IsAdminOrReadOnly]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return CourseDetailSerializer
        return CourseSerializer

    def get_queryset(self):
        qs = Course.objects.all().prefetch_related('enrollments', 'materials')
        department = self.request.query_params.get('department')
        search = self.request.query_params.get('search')
        active_only = self.request.query_params.get('active_only')

        if department:
            qs = qs.filter(department__icontains=department)
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(code__icontains=search) |
                Q(instructor_name__icontains=search) |
                Q(description__icontains=search)
            )
        if active_only and active_only.lower() in ('true', '1'):
            qs = qs.filter(is_active=True)

        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class LearningMaterialViewSet(viewsets.ModelViewSet):
    """
    Learning Material Management ViewSet:
    - Public / Students: Read materials for courses
    - Admins: Create, Update, Delete materials with full CRUD
    """
    queryset = LearningMaterial.objects.all().select_related('course')
    serializer_class = LearningMaterialSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        qs = LearningMaterial.objects.all().select_related('course')
        course_id = self.request.query_params.get('course')
        material_type = self.request.query_params.get('material_type')
        search = self.request.query_params.get('search')

        if course_id:
            qs = qs.filter(course_id=course_id)
        if material_type:
            qs = qs.filter(material_type=material_type)
        if search:
            qs = qs.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search)
            )
        return qs


class EnrollmentViewSet(viewsets.ModelViewSet):
    """
    Student Course Registration & Enrollment ViewSet:
    - Students can register for available courses
    - Returns 'Already enrolled in this course.' if duplicate attempted
    - Students can view 'My Courses'
    - Admins can view all student registrations across courses
    """
    queryset = Enrollment.objects.all().select_related('student', 'course')
    serializer_class = EnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrAdmin]

    def get_queryset(self):
        user = self.request.user
        qs = Enrollment.objects.all().select_related('student', 'course')

        # If not admin, restrict strictly to the student's own enrollments
        if not user.is_administrator:
            qs = qs.filter(student=user)

        course_id = self.request.query_params.get('course')
        status_param = self.request.query_params.get('status')
        if course_id:
            qs = qs.filter(course_id=course_id)
        if status_param:
            qs = qs.filter(status=status_param)

        return qs

    def create(self, request, *args, **kwargs):
        user = request.user
        course_id = request.data.get('course')

        if not course_id:
            return Response({"course": ["Course ID is required."]}, status=status.HTTP_400_BAD_REQUEST)

        try:
            course = Course.objects.get(pk=course_id)
        except Course.DoesNotExist:
            return Response({"course": ["Course not found."]}, status=status.HTTP_404_NOT_FOUND)

        if not course.is_active:
            return Response(
                {"detail": "This course is currently closed for registration."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Allow admin to enroll a specific student or default to request.user
        student = user
        if user.is_administrator and request.data.get('student'):
            try:
                student = User.objects.get(pk=request.data.get('student'))
            except User.DoesNotExist:
                return Response({"student": ["Specified student not found."]}, status=status.HTTP_404_NOT_FOUND)

        # Check duplicate enrollment
        if Enrollment.objects.filter(student=student, course=course).exists():
            return Response(
                {"detail": "Already enrolled in this course.", "code": "already_enrolled"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check capacity
        if course.enrolled_count >= course.capacity:
            return Response(
                {"detail": "Course has reached maximum student capacity."},
                status=status.HTTP_400_BAD_REQUEST
            )

        enrollment = Enrollment.objects.create(
            student=student,
            course=course,
            remarks=request.data.get('remarks', ''),
            status=Enrollment.STATUS_ACTIVE
        )

        serializer = self.get_serializer(enrollment)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='my-courses')
    def my_courses(self, request):
        """
        Endpoint explicitly for 'My Courses Page': displays all courses registered by current student.
        """
        enrollments = Enrollment.objects.filter(student=request.user).select_related('course')
        serializer = self.get_serializer(enrollments, many=True)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], url_path='drop')
    def drop_course(self, request, pk=None):
        """
        Allows student to drop or unenroll from a course.
        """
        enrollment = self.get_object()
        enrollment.status = Enrollment.STATUS_DROPPED
        enrollment.save(update_fields=['status'])
        return Response({"message": f"Successfully dropped course {enrollment.course.code}."})


class AdminDashboardStatsView(APIView):
    """
    Admin Management Module: Overview metrics, total courses, materials, students, and enrollments.
    """
    permission_classes = [IsAdminRole]

    def get(self, request):
        total_courses = Course.objects.count()
        active_courses = Course.objects.filter(is_active=True).count()
        total_materials = LearningMaterial.objects.count()
        total_students = User.objects.filter(role=User.ROLE_STUDENT).count()
        total_enrollments = Enrollment.objects.filter(status=Enrollment.STATUS_ACTIVE).count()

        recent_enrollments = Enrollment.objects.select_related('student', 'course')[:10]
        recent_enrollments_data = EnrollmentSerializer(recent_enrollments, many=True).data

        departments = list(
            Course.objects.values('department')
            .annotate(course_count=Count('id'))
            .order_by('-course_count')
        )

        materials_by_type = list(
            LearningMaterial.objects.values('material_type')
            .annotate(count=Count('id'))
            .order_by('-count')
        )

        return Response({
            "metrics": {
                "total_courses": total_courses,
                "active_courses": active_courses,
                "total_materials": total_materials,
                "total_students": total_students,
                "total_enrollments": total_enrollments,
            },
            "recent_enrollments": recent_enrollments_data,
            "departments": departments,
            "materials_by_type": materials_by_type,
        })
