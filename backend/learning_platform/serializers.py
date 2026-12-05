from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Course, LearningMaterial, Enrollment


class UserSerializer(serializers.ModelSerializer):
    is_administrator = serializers.ReadOnlyField()
    is_student = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'student_id', 'department', 'phone',
            'is_administrator', 'is_student', 'date_joined'
        ]
        read_only_fields = ['id', 'date_joined', 'is_administrator', 'is_student']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True, required=True)
    role = serializers.ChoiceField(choices=User.ROLE_CHOICES, default=User.ROLE_STUDENT)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'role', 'student_id', 'department', 'phone'
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({"password_confirm": "Password fields do not match."})

        # Require student_id for student role if provided or format validation
        if attrs.get('role') == User.ROLE_STUDENT and attrs.get('student_id'):
            if User.objects.filter(student_id=attrs['student_id']).exists():
                raise serializers.ValidationError({"student_id": "A student with this ID number already exists."})

        if User.objects.filter(email=attrs.get('email')).exists():
            raise serializers.ValidationError({"email": "A user with this email address already exists."})

        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        role = validated_data.get('role', User.ROLE_STUDENT)

        user = User.objects.create_user(
            password=password,
            **validated_data
        )
        if role == User.ROLE_ADMIN:
            user.is_staff = True
            user.save(update_fields=['is_staff'])
        return user


class LearningMaterialSerializer(serializers.ModelSerializer):
    course_code = serializers.ReadOnlyField(source='course.code')
    course_title = serializers.ReadOnlyField(source='course.title')

    class Meta:
        model = LearningMaterial
        fields = [
            'id', 'course', 'course_code', 'course_title',
            'title', 'description', 'material_type',
            'url', 'file', 'sequence_order',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'course_code', 'course_title']

    def validate(self, attrs):
        url = attrs.get('url', '')
        file = attrs.get('file', None)
        # Check instance attributes if updating
        if self.instance:
            url = url if 'url' in attrs else self.instance.url
            file = file if 'file' in attrs else self.instance.file

        if not url and not file and attrs.get('material_type') in ['video', 'link', 'document']:
            # Either a link or a file or title must provide access
            pass
        return attrs


class CourseSerializer(serializers.ModelSerializer):
    enrolled_count = serializers.IntegerField(read_only=True)
    materials_count = serializers.IntegerField(read_only=True)
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'code', 'title', 'description', 'department',
            'instructor_name', 'duration_weeks', 'capacity',
            'thumbnail_url', 'is_active', 'created_by',
            'created_at', 'updated_at',
            'enrolled_count', 'materials_count', 'is_enrolled'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'created_by', 'enrolled_count', 'materials_count']

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user, status='active').exists()
        return False

    def validate_code(self, value):
        code = value.strip().upper()
        qs = Course.objects.filter(code__iexact=code)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("A course with this course code already exists.")
        return code


class CourseDetailSerializer(CourseSerializer):
    materials = LearningMaterialSerializer(many=True, read_only=True)

    class Meta(CourseSerializer.Meta):
        fields = CourseSerializer.Meta.fields + ['materials']


class EnrollmentSerializer(serializers.ModelSerializer):
    student_details = UserSerializer(source='student', read_only=True)
    course_details = CourseSerializer(source='course', read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            'id', 'student', 'course', 'enrolled_at',
            'status', 'remarks', 'student_details', 'course_details'
        ]
        read_only_fields = ['id', 'enrolled_at', 'student_details', 'course_details']

    def validate(self, attrs):
        request = self.context.get('request')
        student = attrs.get('student') or (request.user if request else None)
        course = attrs.get('course')

        if not student:
            raise serializers.ValidationError({"student": "Student is required."})

        if not course:
            raise serializers.ValidationError({"course": "Course is required."})

        # Ensure active course
        if not course.is_active:
            raise serializers.ValidationError({"course": "This course is not currently open for registration."})

        # Check existing enrollment
        existing = Enrollment.objects.filter(student=student, course=course)
        if self.instance:
            existing = existing.exclude(pk=self.instance.pk)

        if existing.exists():
            raise serializers.ValidationError({"detail": "Already enrolled in this course."})

        # Check capacity
        if course.enrolled_count >= course.capacity:
            raise serializers.ValidationError({"course": "Course has reached maximum student capacity."})

        return attrs
