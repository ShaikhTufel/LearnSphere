from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, Course, LearningMaterial, Enrollment


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'role', 'student_id', 'department', 'is_staff')
    list_filter = ('role', 'is_staff', 'is_superuser', 'department')
    fieldsets = UserAdmin.fieldsets + (
        ('College Details', {'fields': ('role', 'student_id', 'department', 'phone')}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('College Details', {'fields': ('role', 'student_id', 'department', 'phone')}),
    )


class LearningMaterialInline(admin.TabularInline):
    model = LearningMaterial
    extra = 1


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ('code', 'title', 'department', 'instructor_name', 'duration_weeks', 'capacity', 'is_active', 'created_at')
    list_filter = ('department', 'is_active')
    search_fields = ('code', 'title', 'instructor_name', 'description')
    inlines = [LearningMaterialInline]


@admin.register(LearningMaterial)
class LearningMaterialAdmin(admin.ModelAdmin):
    list_display = ('title', 'course', 'material_type', 'sequence_order', 'created_at')
    list_filter = ('material_type', 'course__department')
    search_fields = ('title', 'course__code', 'course__title', 'description')


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ('student', 'course', 'status', 'enrolled_at')
    list_filter = ('status', 'course')
    search_fields = ('student__username', 'student__email', 'student__student_id', 'course__code', 'course__title')
