@echo off
echo.
echo 🚀 NCM Chatbot - Vercel Deployment Script
echo ===========================================
echo.

REM Check if git is initialized
if not exist ".git" (
    echo ❌ Git not initialized. Initializing...
    git init
    git add .
    git commit -m "Initial commit - NCM Chatbot"
)

REM Check if Vercel CLI is installed
where vercel >nul 2>nul
if errorlevel 1 (
    echo 📦 Installing Vercel CLI...
    call npm install -g vercel
)

echo.
echo ✅ Prerequisites checked!
echo.
echo 📝 Deployment Steps:
echo 1. Sign in to Vercel
echo 2. Deploy your application
echo.
echo Starting Vercel deployment...
echo.

REM Deploy to Vercel
call vercel --prod

echo.
echo ✅ Deployment complete!
echo 🌐 Your app is now live on Vercel!
pause
