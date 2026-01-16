@echo off
echo Starting Local Event Finder...
echo.

echo Starting MongoDB...
net start MongoDB
timeout /t 3

echo Starting Backend Server...
start "Backend" cmd /k "cd /d E:\LocalEventFinder\backend && node server.js"
timeout /t 3

echo Starting Frontend Server...
start "Frontend" cmd /k "cd /d E:\LocalEventFinder\frontend && npm run dev"
timeout /t 3

echo.
echo ✅ Local Event Finder is starting up!
echo ✅ Backend: http://localhost:3002
echo ✅ Frontend: http://localhost:5173
echo.
echo Press any key to open the application in browser...
pause >nul

start http://localhost:5173

echo Done! Check the terminal windows for any errors.
pause