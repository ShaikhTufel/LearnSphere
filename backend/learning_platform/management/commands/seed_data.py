from django.core.management.base import BaseCommand
from learning_platform.models import User, Course, LearningMaterial, Enrollment


class Command(BaseCommand):
    help = 'Seeds initial users, college courses, learning materials, and enrollments'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE('Beginning database seeding for Online Learning System...'))

        # 1. Admin User
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@college.edu',
                'first_name': 'System',
                'last_name': 'Administrator',
                'role': User.ROLE_ADMIN,
                'is_staff': True,
                'is_superuser': True,
                'department': 'Academic Affairs'
            }
        )
        admin_user.set_password('AdminPassword123!')
        admin_user.role = User.ROLE_ADMIN
        admin_user.is_staff = True
        admin_user.is_superuser = True
        admin_user.save()
        if created:
            self.stdout.write(self.style.SUCCESS('Created default administrator: admin / AdminPassword123!'))
        else:
            self.stdout.write(self.style.SUCCESS('Updated default administrator: admin / AdminPassword123!'))

        # 2. Student Users
        student1, _ = User.objects.get_or_create(
            username='student1',
            defaults={
                'email': 'alex@college.edu',
                'first_name': 'Alex',
                'last_name': 'Morgan',
                'role': User.ROLE_STUDENT,
                'student_id': 'CS-2026-001',
                'department': 'Computer Science',
                'phone': '+1-555-0101'
            }
        )
        student1.set_password('StudentPass123!')
        student1.role = User.ROLE_STUDENT
        student1.save()

        student2, _ = User.objects.get_or_create(
            username='student2',
            defaults={
                'email': 'sarah@college.edu',
                'first_name': 'Sarah',
                'last_name': 'Chen',
                'role': User.ROLE_STUDENT,
                'student_id': 'IT-2026-002',
                'department': 'Information Technology',
                'phone': '+1-555-0102'
            }
        )
        student2.set_password('StudentPass123!')
        student2.role = User.ROLE_STUDENT
        student2.save()

        self.stdout.write(self.style.SUCCESS('Created demo students: student1, student2 (Password: StudentPass123!)'))

        # 3. Courses
        courses_data = [
            {
                'code': 'CS101',
                'title': 'Introduction to Computer Science & Python Programming',
                'description': 'A foundational college course covering computational thinking, algorithm design, control flow, functions, object-oriented concepts, and hands-on Python programming.',
                'department': 'Computer Science',
                'instructor_name': 'Dr. Raymond Mitchell',
                'duration_weeks': 10,
                'capacity': 60,
                'thumbnail_url': 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Syllabus and Course Roadmap',
                        'description': 'Complete syllabus, grading rubric, weekly laboratory milestones, and recommended readings.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/pages/syllabus/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Lecture 01: Computational Thinking & Python Basics',
                        'description': 'Understanding variables, data types, standard input/output, and algorithmic logic.',
                        'material_type': LearningMaterial.TYPE_VIDEO,
                        'url': 'https://www.youtube.com/watch?v=kqtD5dpn9C8',
                        'sequence_order': 2,
                    },
                    {
                        'title': 'Lecture Notes: Data Structures in Python (Lists, Dictionaries)',
                        'description': 'Summary guide on indexing, list comprehensions, hash maps, and key-value operations.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://docs.python.org/3/tutorial/datastructures.html',
                        'sequence_order': 3,
                    },
                    {
                        'title': 'Lab 1 Practice Quiz & Knowledge Check',
                        'description': '15 interactive questions covering variables, loops, and condition branching.',
                        'material_type': LearningMaterial.TYPE_QUIZ,
                        'url': 'https://www.w3schools.com/python/python_quiz.asp',
                        'sequence_order': 4,
                    }
                ]
            },
            {
                'code': 'CS201',
                'title': 'Data Structures and Algorithms in Practice',
                'description': 'Rigorous study of fundamental data structures: linked lists, stacks, queues, binary search trees, hash tables, graph traversals, and asymptotic complexity analysis (Big-O).',
                'department': 'Computer Science',
                'instructor_name': 'Prof. Evelyn Vance',
                'duration_weeks': 12,
                'capacity': 50,
                'thumbnail_url': 'https://images.unsplash.com/photo-1516116211227-bbc0c2738b89?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Asymptotic Analysis & Big-O Reference Cheat Sheet',
                        'description': 'Time and space complexity cheat sheet for sorting, search algorithms, and data structures.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://www.bigocheatsheet.com/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Lecture 03: Balanced Trees and Binary Search Algorithms',
                        'description': 'Binary search tree invariants, AVL tree rotation mechanisms, and logarithmic search proofs.',
                        'material_type': LearningMaterial.TYPE_VIDEO,
                        'url': 'https://www.youtube.com/watch?v=7h1s2SojIRw',
                        'sequence_order': 2,
                    },
                    {
                        'title': 'Graph Algorithms: BFS vs DFS Implementation',
                        'description': 'Adjacency list representations, breadth-first search queue implementation, and recursion trees.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://visualgo.net/en/dfsbfs',
                        'sequence_order': 3,
                    }
                ]
            },
            {
                'code': 'WEB301',
                'title': 'Full-Stack Web Engineering: React & Django',
                'description': 'Modern web application development covering RESTful API architecture, Django ORM, authentication, CORS, React state management, hooks, and responsive user interfaces.',
                'department': 'Information Technology',
                'instructor_name': 'Dr. Marcus Sterling',
                'duration_weeks': 10,
                'capacity': 45,
                'thumbnail_url': 'https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'REST API Design Guidelines & Standards',
                        'description': 'RFC HTTP status codes, standard JSON request-response formatting, and JWT auth workflows.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://restfulapi.net/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Lecture: React Component Lifecycle & State Hooks',
                        'description': 'Deep dive into useState, useEffect, context providers, and clean component composition.',
                        'material_type': LearningMaterial.TYPE_VIDEO,
                        'url': 'https://react.dev/learn',
                        'sequence_order': 2,
                    },
                    {
                        'title': 'Django REST Framework Security Checklist',
                        'description': 'Permission classes, token expiration policies, rate limiting, and SQL injection prevention.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://www.django-rest-framework.org/api-guide/permissions/',
                        'sequence_order': 3,
                    }
                ]
            },
            {
                'code': 'DB202',
                'title': 'Relational Database Design and MySQL Architecture',
                'description': 'Relational database theory, Entity-Relationship modeling, normalization up to BCNF, SQL query optimization, indexes, ACID transactions, and MySQL storage engines.',
                'department': 'Information Technology',
                'instructor_name': 'Prof. Angela Gomez',
                'duration_weeks': 8,
                'capacity': 50,
                'thumbnail_url': 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Database Schema Normalization Guide (1NF to 3NF)',
                        'description': 'Step-by-step worked examples resolving update, insertion, and deletion anomalies.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://dev.mysql.com/doc/refman/8.0/en/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'SQL Indexing Strategies and Query Execution Plans',
                        'description': 'Understanding EXPLAIN output, B-Tree indexes, composite keys, and range query tuning.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://use-the-index-luke.com/',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'AI401',
                'title': 'Applied Artificial Intelligence & Machine Learning',
                'description': 'Supervised and unsupervised learning, linear regression, decision trees, support vector machines, neural networks, model evaluation metrics, and ethical AI deployment.',
                'department': 'Computer Science',
                'instructor_name': 'Dr. Kenji Takahashi',
                'duration_weeks': 12,
                'capacity': 40,
                'thumbnail_url': 'https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Machine Learning Math Foundations: Linear Algebra & Probability',
                        'description': 'Matrix transformations, gradients, partial derivatives, and probability distributions.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://mml-book.github.io/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Introduction to Deep Neural Networks & Backpropagation',
                        'description': 'Visualizing perceptrons, activation functions (ReLU, Sigmoid), and gradient descent.',
                        'material_type': LearningMaterial.TYPE_VIDEO,
                        'url': 'https://www.3blue1brown.com/topics/neural-networks',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'CS302',
                'title': 'Operating Systems & Concurrent Programming',
                'description': 'Core OS concepts including process scheduling, threads, synchronization, deadlocks, virtual memory management, file systems, and POSIX system calls.',
                'department': 'Computer Science',
                'instructor_name': 'Dr. Alan Thornton',
                'duration_weeks': 12,
                'capacity': 55,
                'thumbnail_url': 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Operating Systems: Three Easy Pieces (Syllabus & Text)',
                        'description': 'Comprehensive reference on virtualization, concurrency, and persistence.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://pages.cs.wisc.edu/~remzi/OSTEP/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Concurrency, Mutexes, and Semaphores Explained',
                        'description': 'Practical guide to avoiding race conditions and deadlocks in multi-threaded applications.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://en.cppreference.com/w/cpp/thread',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'NET201',
                'title': 'Computer Networks & Internet Protocols',
                'description': 'Deep dive into the OSI and TCP/IP models, DNS, HTTP/HTTPS, routing algorithms, socket programming, subnetting, and network troubleshooting.',
                'department': 'Information Technology',
                'instructor_name': 'Prof. Priya Nair',
                'duration_weeks': 10,
                'capacity': 60,
                'thumbnail_url': 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'TCP/IP & OSI Model Architecture Reference',
                        'description': 'Layer-by-layer breakdown of packet encapsulation, switching, and routing.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://developer.mozilla.org/en-US/docs/Glossary/TCP',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'HTTP/2, TLS Handshake, and Modern Web Networking',
                        'description': 'How browsers establish secure connections and multiplex requests over TCP.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'SEC301',
                'title': 'Cybersecurity Fundamentals & Ethical Hacking',
                'description': 'Principles of information security, cryptography, OWASP Top 10 web vulnerabilities, network defense, penetration testing methodologies, and incident response.',
                'department': 'Cybersecurity',
                'instructor_name': 'Dr. Victor Alvarez',
                'duration_weeks': 10,
                'capacity': 45,
                'thumbnail_url': 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'OWASP Top 10 Web Application Security Risks',
                        'description': 'Detailed study of injection, broken access control, and cryptographic failures.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://owasp.org/www-project-top-ten/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Applied Cryptography & Public Key Infrastructure',
                        'description': 'Symmetric vs asymmetric encryption, hashing, digital signatures, and TLS certificates.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://cryptobook.nakov.com/',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'CLD402',
                'title': 'Cloud Computing, Docker & Kubernetes',
                'description': 'Cloud-native architecture, containerization with Docker, orchestration with Kubernetes, CI/CD pipelines, serverless computing, and infrastructure as code.',
                'department': 'Information Technology',
                'instructor_name': 'Prof. Hannah Brooks',
                'duration_weeks': 10,
                'capacity': 50,
                'thumbnail_url': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Docker Containerization & Multi-Stage Builds Guide',
                        'description': 'Writing efficient Dockerfiles, managing volumes, and networking containers.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://docs.docker.com/get-started/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Kubernetes Core Concepts: Pods, Services & Deployments',
                        'description': 'Declarative cluster management, scaling, and rolling updates.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://kubernetes.io/docs/concepts/overview/',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'MOB303',
                'title': 'Cross-Platform Mobile App Development',
                'description': 'Building responsive mobile applications for iOS and Android using React Native, navigation patterns, local storage, REST API integration, and app deployment.',
                'department': 'Software Engineering',
                'instructor_name': 'Prof. Daniel Kim',
                'duration_weeks': 8,
                'capacity': 45,
                'thumbnail_url': 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'React Native Core Components & Flexbox Layout',
                        'description': 'Designing adaptive mobile interfaces across screen sizes and platforms.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://reactnative.dev/docs/getting-started',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Mobile State Management & Offline Persistence',
                        'description': 'Handling async storage, network state, and smooth list rendering.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://reactnative.dev/docs/performance',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'DS205',
                'title': 'Data Science, Pandas & Data Visualization',
                'description': 'Exploratory data analysis, data cleaning, statistical inference, NumPy, Pandas DataFrames, and creating compelling visualizations with Matplotlib and Seaborn.',
                'department': 'Data Science',
                'instructor_name': 'Dr. Sophia Patel',
                'duration_weeks': 9,
                'capacity': 55,
                'thumbnail_url': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Pandas DataFrame Manipulation & Aggregation',
                        'description': 'Grouping, merging, pivoting, and handling missing values in tabular datasets.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://pandas.pydata.org/docs/user_guide/10min.html',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Statistical Visualization Best Practices',
                        'description': 'Choosing the right chart types for distributions, correlations, and time series.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://seaborn.pydata.org/tutorial.html',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'SE301',
                'title': 'Software Engineering & Agile System Design',
                'description': 'Software development lifecycle, Agile & Scrum methodologies, SOLID principles, design patterns, automated testing, Git workflows, and scalable system architecture.',
                'department': 'Software Engineering',
                'instructor_name': 'Dr. Robert Hayes',
                'duration_weeks': 10,
                'capacity': 60,
                'thumbnail_url': 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'SOLID Principles & Object-Oriented Design Patterns',
                        'description': 'Factory, Strategy, Observer, and Dependency Injection patterns in production code.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://refactoring.guru/design-patterns',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Git Branching Strategies & Code Review Guidelines',
                        'description': 'Feature branches, pull requests, semantic commits, and CI test gates.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://git-scm.com/book/en/v2',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'UIUX210',
                'title': 'UI/UX Design Principles & Interactive Prototyping',
                'description': 'Human-computer interaction, user research, wireframing, design systems, typography, color theory, accessibility (WCAG), and interactive prototyping.',
                'department': 'Design & Media',
                'instructor_name': 'Prof. Claire Bennett',
                'duration_weeks': 8,
                'capacity': 45,
                'thumbnail_url': 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Web Content Accessibility Guidelines (WCAG) Quick Reference',
                        'description': 'Designing inclusive interfaces with proper contrast, keyboard navigation, and ARIA.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://www.w3.org/WAI/WCAG21/quickref/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Usability Heuristics & Design Systems',
                        'description': 'Nielsen usability heuristics, spacing scales, and reusable component tokens.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://www.nngroup.com/articles/ten-usability-heuristics/',
                        'sequence_order': 2,
                    }
                ]
            },
            {
                'code': 'CS305',
                'title': 'Java Programming & Enterprise Backend Systems',
                'description': 'Object-oriented programming in Java, collections framework, streams, exception handling, multithreading, and building enterprise REST services with Spring Boot.',
                'department': 'Computer Science',
                'instructor_name': 'Dr. Vikram Mehta',
                'duration_weeks': 12,
                'capacity': 55,
                'thumbnail_url': 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60',
                'is_active': True,
                'materials': [
                    {
                        'title': 'Java Collections, Generics & Stream API',
                        'description': 'Functional-style data processing and type-safe collections in modern Java.',
                        'material_type': LearningMaterial.TYPE_DOCUMENT,
                        'url': 'https://dev.java/learn/',
                        'sequence_order': 1,
                    },
                    {
                        'title': 'Spring Boot REST Controller & Dependency Injection',
                        'description': 'Structuring layered backend services with controllers, services, and repositories.',
                        'material_type': LearningMaterial.TYPE_NOTE,
                        'url': 'https://spring.io/guides/gs/rest-service/',
                        'sequence_order': 2,
                    }
                ]
            }
        ]

        for c_data in courses_data:
            materials = c_data.pop('materials', [])
            course, c_created = Course.objects.update_or_create(
                code=c_data['code'],
                defaults={
                    **c_data,
                    'created_by': admin_user
                }
            )
            action = 'Created' if c_created else 'Updated'
            self.stdout.write(f"  {action} course: [{course.code}] {course.title}")

            for m_data in materials:
                LearningMaterial.objects.update_or_create(
                    course=course,
                    title=m_data['title'],
                    defaults=m_data
                )

        # 4. Initial Enrollments
        cs101 = Course.objects.get(code='CS101')
        web301 = Course.objects.get(code='WEB301')

        Enrollment.objects.get_or_create(
            student=student1,
            course=cs101,
            defaults={'status': Enrollment.STATUS_ACTIVE, 'remarks': 'Spring 2026 Semester enrollment'}
        )
        Enrollment.objects.get_or_create(
            student=student1,
            course=web301,
            defaults={'status': Enrollment.STATUS_ACTIVE, 'remarks': 'Core elective selection'}
        )
        Enrollment.objects.get_or_create(
            student=student2,
            course=cs101,
            defaults={'status': Enrollment.STATUS_ACTIVE, 'remarks': 'Prerequisite requirement'}
        )

        self.stdout.write(self.style.SUCCESS('Successfully seeded database with courses, materials, and sample enrollments!'))
