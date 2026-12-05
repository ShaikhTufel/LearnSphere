# Group 16 – Online Learning System

A complete, production-ready college academic web platform designed to facilitate course administration and student learning. Built with a decoupled **Django REST Framework** backend, a modern **React (Vite + Tailwind CSS)** frontend, and configured for **MySQL** database persistence through environment variables.

---

## 📌 Project Definition & Acceptance Criteria

- **Project Definition**: Develop an educational platform where administrators can manage courses and students can view course details and learning materials.
- **Specification Compliance**: Fully implements all 9 pages, CRUD requirements, and 4 expected modules defined in the Group 16 project specification.

### Implemented Pages & Functionalities Matrix

| Page | Functionality | CRUD | Access Role | Route |
| :--- | :--- | :---: | :--- | :--- |
| **Learning Home Page** | Displays available courses, platform metrics, and system overview. | **R** | Public / All | `/` |
| **Course List Page** | Displays all available courses with department filtering and keyword search. | **R** | Public / All | `/courses` |
| **Course Details Page** | Displays complete course description, instructor info, capacity, and learning materials. | **R** | Public / All | `/courses/:id` |
| **Course Registration Page** | Allows students to register for available courses. Enforces uniqueness. | **C** | Student / Admin | `/register-course/:id` |
| **My Courses Page** | Displays courses registered by the current logged-in student with material links & unenroll option. | **R** | Student | `/my-courses` |
| **Add Course Page** | Allows administrators to create new college courses. | **C** | Administrator | `/admin/courses/add` |
| **Edit Course Page** | Allows administrators to update existing course information. | **U** | Administrator | `/admin/courses/:id/edit` |
| **Learning Material Page** | Full CRUD portal for course materials (lecture notes, videos, PDFs, quizzes). | **C, R, U, D** | Administrator | `/admin/materials` |
| **Course Management Page** | Full CRUD portal to manage college courses and enrollment status. | **C, R, U, D** | Administrator | `/admin/courses` |
| **Student Registrations Page** | Administrator oversight of student registrations across all courses. | **R** | Administrator | `/admin/enrollments` |

---

## 🏛️ Expected Modules Breakdown

1. **Course Management**:
   - Create, list, edit, and delete college courses.
   - Course codes (e.g. `CS101`), capacities, department classifications, duration, and status toggle.
2. **Student Registration**:
   - Student account registration and secure JWT authentication.
   - Semester course enrollment with duplicate prevention (`"Already enrolled in this course."`).
   - "My Courses" portal showing student-specific active registrations.
3. **Learning Material Management**:
   - Full CRUD over learning resources attached to courses.
   - Support for video lectures (YouTube/external URLs), PDFs, documents, summary notes, and self-assessment quizzes.
4. **Admin Management**:
   - Role-based authorization: non-admin students are blocked with `HTTP 403 Forbidden` on all management write endpoints.
   - System overview metrics (total courses, active offerings, enrolled students, learning materials).
   - Roster view of course registrations with student IDs and enrollment timestamps.

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Python 3.11, Django 5.1, Django REST Framework, SimpleJWT for token authentication, django-cors-headers, PyMySQL.
- **Frontend**: React 19, Vite, React Router DOM v7, Tailwind CSS v4, Lucide React icons.
- **Database**: MySQL (default configured via `.env` variables; includes seamless local SQLite fallback switch for testing environments).
- **Architecture**: Decoupled Client-Server architecture interacting exclusively through JSON REST API endpoints.

---

## 🔑 Demo User Credentials

The database can be seeded with realistic sample data using the automated management command. Use these credentials to test:

| Role | Username | Email | Password | Permissions |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | `admin` | `admin@college.edu` | `AdminPassword123!` | Full administrative access, Course CRUD, Material CRUD, Registrations overview |
| **Student 1** | `student1` | `alex@college.edu` | `StudentPass123!` | Browse courses, view materials, register for courses, My Courses |
| **Student 2** | `student2` | `sarah@college.edu` | `StudentPass123!` | Browse courses, register for courses, My Courses |

> *Quick-fill buttons are also provided directly on the Login page for convenience during evaluation.*

---

## 🚀 Setup & Execution Guide

### Prerequisites
- **Python**: 3.10+ (tested on Python 3.11)
- **Node.js**: v18+ (tested on Node v22.15)
- **MySQL Server**: 8.0+ (or MariaDB)

---

### Step 1: MySQL Database Setup

1. Start your local MySQL server (via MySQL Workbench, XAMPP, or command line).
2. Log in to MySQL and create the database:
   ```sql
   CREATE DATABASE online_learning_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Ensure a MySQL user exists with privileges on this database (default user is usually `root` with no password or your custom password).

---

### Step 2: Backend Setup (Django + DRF)

1. Open a terminal and navigate to the `backend` folder:
   ```powershell
   cd backend
   ```

2. Create and activate a Python virtual environment:
   - **Windows**:
     ```powershell
     python -m venv venv
     .\venv\Scripts\activate
     ```
   - **Linux / macOS**:
     ```bash
     python3 -m venv venv
     source venv/bin/activate
     ```

3. Install backend dependencies:
   ```powershell
   pip install -r requirements.txt
   ```

4. Configure environment variables in `backend/.env`:
   - Copy `.env.example` to `.env`:
     ```powershell
     cp .env.example .env
     ```
   - Verify or edit the MySQL credentials in `.env`:
     ```env
     SECRET_KEY=college-project-secret-key-change-in-production-2026
     DEBUG=True
     ALLOWED_HOSTS=localhost,127.0.0.1

     # MySQL Database configuration
     DB_ENGINE=mysql
     DB_NAME=online_learning_db
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_HOST=127.0.0.1
     DB_PORT=3306

     # Note: Set USE_SQLITE=True only if you wish to run/test without a live MySQL daemon
     USE_SQLITE=False
     ```

5. Apply database migrations:
   ```powershell
   python manage.py migrate
   ```

6. Seed sample courses, learning materials, and users:
   ```powershell
   python manage.py seed_data
   ```

7. (Optional) Run automated backend test suite:
   ```powershell
   python manage.py test learning_platform
   ```

8. Start the Django development server:
   ```powershell
   python manage.py runserver 127.0.0.1:8000
   ```
   *The backend REST API will be live at `http://127.0.0.1:8000/api/`.*

---

### Step 3: Frontend Setup (React + Vite)

1. Open a second terminal and navigate to the `frontend` folder:
   ```powershell
   cd frontend
   ```

2. Install frontend packages:
   ```powershell
   npm install
   ```

3. Configure environment variables in `frontend/.env`:
   - Copy `.env.example` to `.env`:
     ```powershell
     cp .env.example .env
     ```
   - Contents of `frontend/.env`:
     ```env
     VITE_API_BASE_URL=http://127.0.0.1:8000/api
     ```

4. Verify production build:
   ```powershell
   npm run build
   ```

5. Start the React development server:
   ```powershell
   npm run dev
   ```
   *The frontend application will be live at `http://localhost:5173`.*

---

## 📡 REST API Reference

| Method | Endpoint | Description | Access Control |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register/` | Register new student or administrator | Public |
| `POST` | `/api/auth/login/` | Obtain JWT access and refresh tokens | Public |
| `GET` | `/api/auth/profile/` | Get authenticated user profile | Authenticated |
| `GET` | `/api/courses/` | List all courses (supports `?search=` and `?department=`) | Public |
| `POST` | `/api/courses/` | Create a new course | Admin Only |
| `GET` | `/api/courses/:id/` | Retrieve course details with learning materials | Public |
| `PUT/PATCH`| `/api/courses/:id/` | Update course details | Admin Only |
| `DELETE` | `/api/courses/:id/` | Delete course and its associated materials | Admin Only |
| `GET` | `/api/materials/` | List materials (supports `?course=` and `?material_type=`) | Public |
| `POST` | `/api/materials/` | Add learning material (URL or file upload) | Admin Only |
| `PATCH` | `/api/materials/:id/` | Update learning material | Admin Only |
| `DELETE` | `/api/materials/:id/` | Delete learning material | Admin Only |
| `GET` | `/api/enrollments/` | View enrollments (Admins see all; Students see own) | Authenticated |
| `POST` | `/api/enrollments/` | Register student in a course (Unique check) | Student / Admin |
| `GET` | `/api/enrollments/my-courses/` | Retrieve current student's registered courses | Student |
| `DELETE` | `/api/enrollments/:id/` | Unenroll / drop course | Owner / Admin |
| `GET` | `/api/admin/stats/` | Overview analytics & metrics for Admin Management | Admin Only |

---

## 🧪 Automated Testing Verification

The backend test suite (`backend/learning_platform/tests.py`) tests all core business rules and access controls:
- **Authentication**: Student registration, JWT token generation, valid login, invalid password rejection.
- **Admin Permissions**: Verifies students receive `HTTP 403 Forbidden` on course creation, deletion, and material addition.
- **Course CRUD**: Course creation, partial update (`PATCH`), and deletion by administrator.
- **Material CRUD**: Creation, modification, and deletion of syllabus resources.
- **Enrollment Uniqueness**: Confirms duplicate enrollment returns `HTTP 400 Bad Request` with `"Already enrolled in this course."`.
- **My Courses Isolation**: Confirms student queries return only their registered courses.
- **Admin Stats**: Ensures dashboard metrics compute accurately and blocks student access with `403`.

**Execution Result**:
```text
Ran 15 tests in 26.926s
OK
```

---

## 🎨 UI Design Decisions

The frontend design reflects visual best practices inspired by modern education dashboards:
- **Palette**: Calm, distraction-free slate background (`#f8fafc`) with restrained navy/indigo accents (`#1e1b4b`, `#312e81`, `#4338ca`).
- **Typography**: Clean, readable sans-serif hierarchy using *Plus Jakarta Sans*.
- **Card Layout**: Balanced spacing with course tags, instructor metadata, duration, and enrollment indicators.
- **Practical Admin Tables**: High-density management tables with instant action icons (Edit, Manage Materials, View, Delete).
- **Accessibility**: Visible keyboard focus rings (`:focus-visible`), aria labels, and responsive layout across mobile, tablet, and desktop viewports.

---

## 📄 License & Attribution

Group 16 Academic College Project – Online Learning System.
Developed as a complete working full-stack implementation.
