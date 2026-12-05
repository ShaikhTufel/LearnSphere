from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.exceptions import ValidationError


class User(AbstractUser):
    """
    Custom user model supporting Student and Administrator roles for the Online Learning System.
    """
    ROLE_STUDENT = 'student'
    ROLE_ADMIN = 'admin'
    ROLE_CHOICES = (
        (ROLE_STUDENT, 'Student'),
        (ROLE_ADMIN, 'Administrator'),
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=ROLE_STUDENT,
        help_text="Role of the user in the learning system"
    )
    student_id = models.CharField(
        max_length=50,
        blank=True,
        null=True,
        unique=True,
        help_text="College Student Identification Number (e.g. CS-2026-001)"
    )
    department = models.CharField(
        max_length=100,
        blank=True,
        default='',
        help_text="Academic department"
    )
    phone = models.CharField(
        max_length=30,
        blank=True,
        default=''
    )

    @property
    def is_administrator(self):
        return self.role == self.ROLE_ADMIN or self.is_superuser or self.is_staff

    @property
    def is_student(self):
        return self.role == self.ROLE_STUDENT

    def save(self, *args, **kwargs):
        # Synchronize is_staff with admin role for Django admin panel compatibility
        if self.role == self.ROLE_ADMIN:
            self.is_staff = True
        super().save(*args, **kwargs)

    def __str__(self):
        role_label = "Admin" if self.is_administrator else "Student"
        full_name = self.get_full_name() or self.username
        return f"{full_name} ({role_label})"


class Course(models.Model):
    """
    Course Model representing college courses managed by administrators.
    """
    code = models.CharField(max_length=50, unique=True, help_text="Unique course code e.g. CS101")
    title = models.CharField(max_length=200)
    description = models.TextField(help_text="Comprehensive course description and syllabus overview")
    department = models.CharField(max_length=100, default='Computer Science')
    instructor_name = models.CharField(max_length=150)
    duration_weeks = models.PositiveIntegerField(default=8, help_text="Course duration in weeks")
    capacity = models.PositiveIntegerField(default=60, help_text="Maximum students allowed")
    thumbnail_url = models.URLField(blank=True, default='', max_length=500)
    is_active = models.BooleanField(default=True, help_text="Whether course is available for registration")
    created_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='created_courses'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    @property
    def enrolled_count(self):
        return self.enrollments.filter(status='active').count()

    @property
    def materials_count(self):
        return self.materials.count()

    def __str__(self):
        return f"[{self.code}] {self.title}"


class LearningMaterial(models.Model):
    """
    Learning Material Model representing syllabus content, lectures, documents, and reference links.
    """
    TYPE_DOCUMENT = 'document'
    TYPE_VIDEO = 'video'
    TYPE_NOTE = 'note'
    TYPE_LINK = 'link'
    TYPE_QUIZ = 'quiz'

    MATERIAL_TYPE_CHOICES = (
        (TYPE_DOCUMENT, 'Document / PDF'),
        (TYPE_VIDEO, 'Video Lecture'),
        (TYPE_NOTE, 'Lecture Note'),
        (TYPE_LINK, 'Reference Link'),
        (TYPE_QUIZ, 'Self Quiz / Exercise'),
    )

    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name='materials'
    )
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default='')
    material_type = models.CharField(
        max_length=20,
        choices=MATERIAL_TYPE_CHOICES,
        default=TYPE_DOCUMENT
    )
    url = models.URLField(blank=True, default='', max_length=500, help_text="External URL or video link")
    file = models.FileField(upload_to='materials/', blank=True, null=True, help_text="Uploaded document or slides")
    sequence_order = models.PositiveIntegerField(default=1, help_text="Display order in course syllabus")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['sequence_order', 'id']

    def __str__(self):
        return f"{self.course.code} - {self.title} ({self.get_material_type_display()})"


class Enrollment(models.Model):
    """
    Student Course Registration Model.
    Enforces uniqueness: a student can only register for a course once.
    """
    STATUS_ACTIVE = 'active'
    STATUS_COMPLETED = 'completed'
    STATUS_DROPPED = 'dropped'

    STATUS_CHOICES = (
        (STATUS_ACTIVE, 'Active'),
        (STATUS_COMPLETED, 'Completed'),
        (STATUS_DROPPED, 'Dropped'),
    )

    student = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='enrollments'
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name='enrollments'
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default=STATUS_ACTIVE)
    remarks = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['-enrolled_at']
        constraints = [
            models.UniqueConstraint(
                fields=['student', 'course'],
                name='unique_student_course_enrollment'
            )
        ]

    def clean(self):
        super().clean()
        if self.student.role != User.ROLE_STUDENT and not self.student.is_superuser:
            raise ValidationError({'student': 'Only registered students can enroll in courses.'})

    def __str__(self):
        return f"{self.student.username} -> {self.course.code} ({self.status})"
