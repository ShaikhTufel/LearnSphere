from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from .models import User, Course, LearningMaterial, Enrollment


class OnlineLearningSystemTests(TestCase):
    def setUp(self):
        self.client = APIClient()

        # Admin User
        self.admin = User.objects.create_user(
            username='admin_test',
            email='admin@college.test',
            password='AdminPassword123!',
            role=User.ROLE_ADMIN,
            is_staff=True
        )

        # Student User 1
        self.student1 = User.objects.create_user(
            username='student1_test',
            email='student1@college.test',
            password='StudentPass123!',
            role=User.ROLE_STUDENT,
            student_id='TEST-001',
            department='Computer Science'
        )

        # Student User 2
        self.student2 = User.objects.create_user(
            username='student2_test',
            email='student2@college.test',
            password='StudentPass123!',
            role=User.ROLE_STUDENT,
            student_id='TEST-002',
            department='Information Technology'
        )

        # Sample Course
        self.course1 = Course.objects.create(
            code='CS101',
            title='Intro to Programming',
            description='Fundamentals of programming logic and functions.',
            department='Computer Science',
            instructor_name='Prof. Test',
            duration_weeks=8,
            capacity=30,
            created_by=self.admin
        )

        # Sample Course 2
        self.course2 = Course.objects.create(
            code='CS201',
            title='Data Structures',
            description='Stacks, Queues, Trees, and Graphs.',
            department='Computer Science',
            instructor_name='Prof. Test 2',
            duration_weeks=10,
            capacity=30,
            created_by=self.admin
        )

        # Sample Material
        self.material1 = LearningMaterial.objects.create(
            course=self.course1,
            title='Lecture 1 Slides',
            description='Introduction slides',
            material_type=LearningMaterial.TYPE_DOCUMENT,
            url='https://example.com/lecture1.pdf',
            sequence_order=1
        )

    # ---------------- AUTHENTICATION TESTS ---------------- #

    def test_student_registration(self):
        url = reverse('auth-register')
        payload = {
            'username': 'newstudent',
            'email': 'newstudent@college.test',
            'password': 'StrongPassword123!',
            'password_confirm': 'StrongPassword123!',
            'first_name': 'New',
            'last_name': 'Student',
            'role': 'student',
            'student_id': 'CS-2026-999',
            'department': 'Computer Science'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('access', response.data)
        self.assertEqual(response.data['user']['role'], 'student')

    def test_login_success(self):
        url = reverse('auth-login')
        payload = {
            'username': 'student1_test',
            'password': 'StudentPass123!'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertEqual(response.data['user']['username'], 'student1_test')

    def test_login_invalid_credentials(self):
        url = reverse('auth-login')
        payload = {
            'username': 'student1_test',
            'password': 'WrongPassword!'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    # ---------------- PERMISSION & ADMIN RESTRICTION TESTS ---------------- #

    def test_student_cannot_create_course(self):
        self.client.force_authenticate(user=self.student1)
        url = reverse('course-list')
        payload = {
            'code': 'HACK101',
            'title': 'Unauthorized Course',
            'description': 'Student attempt to create course',
            'department': 'Computer Science',
            'instructor_name': 'Hacker',
            'duration_weeks': 4,
            'capacity': 10
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_student_cannot_delete_course(self):
        self.client.force_authenticate(user=self.student1)
        url = reverse('course-detail', kwargs={'pk': self.course1.pk})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        # Course still exists
        self.assertTrue(Course.objects.filter(pk=self.course1.pk).exists())

    def test_student_cannot_create_learning_material(self):
        self.client.force_authenticate(user=self.student1)
        url = reverse('material-list')
        payload = {
            'course': self.course1.pk,
            'title': 'Unauthorized Material',
            'material_type': 'document',
            'url': 'https://example.com/unauth.pdf'
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    # ---------------- ADMIN CRUD TESTS ---------------- #

    def test_admin_can_create_course(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('course-list')
        payload = {
            'code': 'CS301',
            'title': 'Advanced Algorithms',
            'description': 'Graph theory, dynamic programming, and network flows.',
            'department': 'Computer Science',
            'instructor_name': 'Prof. Vance',
            'duration_weeks': 12,
            'capacity': 40
        }
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Course.objects.filter(code='CS301').count(), 1)

    def test_admin_can_update_course(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('course-detail', kwargs={'pk': self.course1.pk})
        payload = {
            'title': 'Intro to Programming - Updated Title',
            'duration_weeks': 9
        }
        response = self.client.patch(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.course1.refresh_from_db()
        self.assertEqual(self.course1.title, 'Intro to Programming - Updated Title')
        self.assertEqual(self.course1.duration_weeks, 9)

    def test_admin_can_delete_course(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('course-detail', kwargs={'pk': self.course2.pk})
        response = self.client.delete(url)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Course.objects.filter(pk=self.course2.pk).exists())

    def test_admin_learning_material_crud(self):
        self.client.force_authenticate(user=self.admin)

        # 1. Create
        url_list = reverse('material-list')
        payload = {
            'course': self.course1.pk,
            'title': 'Lecture 2 Video',
            'description': 'Recorded stream of lecture 2',
            'material_type': 'video',
            'url': 'https://youtube.com/watch?v=12345',
            'sequence_order': 2
        }
        res_create = self.client.post(url_list, payload, format='json')
        self.assertEqual(res_create.status_code, status.HTTP_201_CREATED)
        material_id = res_create.data['id']

        # 2. Update
        url_detail = reverse('material-detail', kwargs={'pk': material_id})
        res_update = self.client.patch(url_detail, {'title': 'Lecture 2 Updated Video'}, format='json')
        self.assertEqual(res_update.status_code, status.HTTP_200_OK)
        self.assertEqual(res_update.data['title'], 'Lecture 2 Updated Video')

        # 3. Delete
        res_delete = self.client.delete(url_detail)
        self.assertEqual(res_delete.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(LearningMaterial.objects.filter(pk=material_id).exists())

    # ---------------- ENROLLMENT & MY COURSES TESTS ---------------- #

    def test_student_enrollment_success(self):
        self.client.force_authenticate(user=self.student1)
        url = reverse('enrollment-list')
        payload = {'course': self.course1.pk, 'remarks': 'Excited to learn!'}
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Enrollment.objects.filter(student=self.student1, course=self.course1).exists())

    def test_duplicate_enrollment_rejected_with_already_enrolled(self):
        # First enrollment
        Enrollment.objects.create(student=self.student1, course=self.course1)

        # Duplicate enrollment attempt
        self.client.force_authenticate(user=self.student1)
        url = reverse('enrollment-list')
        payload = {'course': self.course1.pk}
        response = self.client.post(url, payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("Already enrolled in this course.", str(response.data))

    def test_my_courses_endpoint_isolation(self):
        # Enroll student 1 in course 1
        Enrollment.objects.create(student=self.student1, course=self.course1)
        # Enroll student 2 in course 2
        Enrollment.objects.create(student=self.student2, course=self.course2)

        # Student 1 checks My Courses
        self.client.force_authenticate(user=self.student1)
        url = reverse('enrollment-my-courses')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Student 1 sees only course 1
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['course'], self.course1.pk)

    def test_admin_dashboard_stats(self):
        self.client.force_authenticate(user=self.admin)
        url = reverse('admin-stats')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('metrics', response.data)
        self.assertGreaterEqual(response.data['metrics']['total_courses'], 2)

    def test_student_cannot_access_admin_stats(self):
        self.client.force_authenticate(user=self.student1)
        url = reverse('admin-stats')
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
