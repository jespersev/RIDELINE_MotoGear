@echo off
cd /d "%~dp0"
where npm >nul 2>&1
if errorlevel 1 (echo Install Node.js first. & pause & exit /b 1)
if not exist "node_modules\.bin\concurrently.cmd" (call npm install || goto fail)
if not exist "server\node_modules\mongoose" (call npm install --prefix server || goto fail)
if not exist "client\node_modules\.bin\vite.cmd" (call npm install --prefix client || goto fail)
echo Website: http://localhost:5173
call npm run dev
pause
exit /b
:fail
echo Dependency installation failed. Check internet connection.
pause
exit /b 1
