@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is missing. Install the LTS version from https://nodejs.org and start this file again. & pause & exit /b 1)
if not exist node_modules\three call npm install
call npm run check
call npm start
pause
