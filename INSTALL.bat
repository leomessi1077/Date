@echo off
echo ========================================
echo  LoveConnect Dating App Installation
echo ========================================
echo.

echo [1/5] Installing root dependencies...
call npm install
if %errorlevel% neq 0 (
    echo Error installing root dependencies!
    pause
    exit /b %errorlevel%
)

echo.
echo [2/5] Installing client dependencies...
cd client
call npm install
if %errorlevel% neq 0 (
    echo Error installing client dependencies!
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo [3/5] Installing server dependencies...
cd server
call npm install
if %errorlevel% neq 0 (
    echo Error installing server dependencies!
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo [4/5] Creating upload directories...
if not exist "server\uploads\avatars" mkdir "server\uploads\avatars"
echo Upload directories created!

echo.
echo [5/5] Setup complete!
echo.
echo ========================================
echo  Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure MongoDB is running
echo 2. Add your OpenAI API key to server\.env
echo 3. Run: npm run dev
echo.
echo For detailed instructions, see README.md
echo.
pause

