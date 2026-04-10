@echo off
REM MongoDB & Mongoose Installation Script for Windows

echo.
echo 🗄️  MongoDB ^& Mongoose Setup
echo ==============================
echo.

REM Install Node.js dependencies
echo 📦 Installing Node.js dependencies...
call npm install

REM Check if .env.local exists
if not exist ".env.local" (
    echo.
    echo 📝 Creating .env.local...
    copy .env.example .env.local
    echo ✅ Please update .env.local with your MongoDB URI
)

REM Seed the database
echo.
echo 🌱 Seeding database with sample tests...
call npm run seed

echo.
echo ✅ Setup complete!
echo.
echo Next steps:
echo 1. Make sure MONGODB_URI is set in .env.local
echo 2. For local MongoDB:
echo    - Download from https://www.mongodb.com/try/download/community
echo    - Or use Docker: docker run -d --name mongodb -p 27017:27017 mongo
echo    - Or use MongoDB Atlas: https://www.mongodb.com/cloud/atlas
echo 3. Run: npm run dev
echo 4. Navigate to http://localhost:3000/signup to create a candidate account
echo 5. Go to dashboard to see the published tests
echo.
pause
