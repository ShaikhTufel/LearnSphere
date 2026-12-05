@echo off
title Online Learning System - Backend API (Django)
cd backend
if not exist "venv\Scripts\activate.bat" (
    echo [ERROR] Virtual environment not found. Running setup...
    python -m venv venv
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    python manage.py migrate
    python manage.py seed_data
) else (
    call venv\Scripts\activate.bat
)

echo Starting Django REST API at http://127.0.0.1:8000/api/ ...
python manage.py runserver 127.0.0.1:8000
pause
