@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js LTS is required.&pause&exit /b 1)
npm install
npm run dist
pause
