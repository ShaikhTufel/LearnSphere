@echo off
echo ===================================================
echo   Group 16 - Online Learning System
echo   First-Time Automated Setup for Second Laptop
echo ===================================================
echo.

echo [1/4] Setting up Python Virtual Environment in Backend...
cd backend
python -m venv venv
call venv\Scripts\activate.bat

echo.
echo [2/4] Installing Python Backend Dependencies...
pip install -r requirements.txt

echo.
echo [3/4] Initializing Database & Seeding Sample Courses...
python manage.py migrate
python manage.py seed_data

cd ..

echo.
echo [4/4] Installing Frontend Node Packages...
cd frontend
call npm install

cd ..

echo.
echo ===================================================
echo   Setup Complete!
echo   To start the project:
echo   - Double-click 'run_backend.bat'
echo   - Double-click 'run_frontend.bat'
echo ===================================================
pause
