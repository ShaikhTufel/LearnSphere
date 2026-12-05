@echo off
title Online Learning System - Frontend (React + Vite)
cd frontend
if not exist "node_modules" (
    echo [INFO] node_modules not found. Installing packages...
    call npm install
)

echo Starting React Vite dev server at http://localhost:5173/ ...
call npm run dev
pause
