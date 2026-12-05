from rest_framework import permissions


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Allows read-only access to any request (students & unauthenticated visitors),
    but restricts create, update, and delete actions strictly to administrators.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated and request.user.is_administrator)


class IsAdminRole(permissions.BasePermission):
    """
    Strict permission requiring user to be an authenticated administrator.
    Blocks students with HTTP 403 Forbidden even if authenticated.
    """
    message = "Administrator privileges are required to perform this action."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_administrator)


class IsStudentUser(permissions.BasePermission):
    """
    Requires authenticated student user (or admin).
    """
    message = "Student authentication is required."

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated)


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Allows students to access their own records (e.g. My Courses or unenrollment),
    while administrators have global management access.
    """
    def has_object_permission(self, request, view, obj):
        if request.user.is_administrator:
            return True
        # For enrollment objects
        if hasattr(obj, 'student'):
            return obj.student == request.user
        return False
