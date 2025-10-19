@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo ╔════════════════════════════════════════════════════════════╗
echo ║     CM Candidate Poll - Installation Script               ║
echo ║     தமிழக முதலமைச்சர் கருத்துக்கணிப்பு                    ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

:: Step 1: Install Dependencies
echo 📦 Step 1: Installing dependencies...
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
call npm install crypto-js

if %errorlevel% equ 0 (
    echo ✅ Dependencies installed successfully
) else (
    echo ❌ Failed to install dependencies
    exit /b 1
)

echo.

:: Step 2: Database Migration Notice
echo 🗄️  Step 2: Database Migration Required
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo ⚠️  IMPORTANT: You need to run the database migration manually.
echo.
echo 📋 Instructions:
echo    1. Open Supabase Dashboard
echo    2. Go to SQL Editor
echo    3. Open file: supabase\migrations\20251018000000_create_cm_poll_tables.sql
echo    4. Copy all content and paste in SQL Editor
echo    5. Click 'Run' to execute
echo.
echo    This will create:
echo    • cm_candidates table
echo    • cm_poll_votes table
echo    • cm_poll_otp table
echo    • Required functions and policies
echo    • Sample candidate data
echo.

:: Step 3: Verification
echo 🔍 Step 3: File Verification
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

set "all_files_exist=true"

set "files[0]=src\components\CMPoll\CMPoll.jsx"
set "files[1]=src\components\CMPoll\CMPollResults.jsx"
set "files[2]=src\components\CMPoll\index.js"
set "files[3]=src\services\cmPollService.js"
set "files[4]=supabase\migrations\20251018000000_create_cm_poll_tables.sql"

for /l %%i in (0,1,4) do (
    if exist "!files[%%i]!" (
        echo ✅ !files[%%i]!
    ) else (
        echo ❌ !files[%%i]! ^(MISSING^)
        set "all_files_exist=false"
    )
)

echo.

if "%all_files_exist%"=="true" (
    echo ✅ All required files are present
) else (
    echo ❌ Some files are missing. Please check the installation.
    exit /b 1
)

echo.

:: Step 4: Environment Setup
echo ⚙️  Step 4: Environment Configuration
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 📝 For production, configure SMS service in .env file:
echo.
echo    # Option 1: Twilio
echo    TWILIO_ACCOUNT_SID=your_account_sid
echo    TWILIO_AUTH_TOKEN=your_auth_token
echo    TWILIO_PHONE_NUMBER=your_phone_number
echo.
echo    # Option 2: MSG91 ^(India^)
echo    MSG91_AUTH_KEY=your_auth_key
echo    MSG91_TEMPLATE_ID=your_template_id
echo.

:: Step 5: Testing Instructions
echo 🧪 Step 5: Testing
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 🚀 Start the development server:
echo    npm run dev
echo.
echo 📱 Test the poll feature:
echo    1. Navigate to the dashboard page
echo    2. Scroll to the CM Poll section
echo    3. Select a candidate
echo    4. Enter a 10-digit mobile number
echo    5. Check console for development OTP
echo    6. Enter OTP and submit vote
echo    7. View live results
echo.

echo 📚 Documentation
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 📖 Setup Guide: CM_POLL_SETUP.md
echo 📖 Feature Docs: CM_POLL_README.md
echo.

echo ╔════════════════════════════════════════════════════════════╗
echo ║                  Installation Complete! ✅                 ║
echo ╚════════════════════════════════════════════════════════════╝
echo.
echo ⚠️  Next Steps:
echo    1. ✅ Dependencies installed
echo    2. ⏳ Run database migration in Supabase
echo    3. ⏳ Configure SMS service ^(optional for dev^)
echo    4. ⏳ Test the feature
echo.
echo 🎉 Happy polling!

pause
