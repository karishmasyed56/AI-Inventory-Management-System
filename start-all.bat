@echo off
echo ===================================================
echo   Starting Enterprise AI Inventory Management System
echo ===================================================

start "Node.js Backend (Port 5000)" cmd /k "cd backend && npm start"
start "Python AI Service (Port 5001)" cmd /k "cd ai-service && python app.py"
start "React Frontend (Port 3000)" cmd /k "cd frontend && npm run dev"

echo.
echo All 3 services are launching in separate terminal windows:
echo   - Backend API: http://localhost:5000
echo   - AI Microservice: http://localhost:5001
echo   - React UI Dashboard: http://localhost:3000
echo.
pause
