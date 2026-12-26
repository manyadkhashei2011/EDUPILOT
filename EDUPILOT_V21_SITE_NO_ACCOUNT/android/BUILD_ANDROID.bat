@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Node.js LTS is required.&pause&exit /b 1)
npm install
npx cap add android
npx cap sync android
npx cap open android
pause
