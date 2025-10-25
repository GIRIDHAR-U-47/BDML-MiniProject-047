@echo off
echo ========================================
echo   StockPredict AI - Quick Start
echo ========================================
echo.

echo Checking for node_modules...
if not exist "node_modules\" (
    echo Installing dependencies...
    call npm install
    echo.
)

echo Starting React development server...
echo.
echo The app will open at http://localhost:3000
echo Press Ctrl+C to stop the server
echo.

call npm start
