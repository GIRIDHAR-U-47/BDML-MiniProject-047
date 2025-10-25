@echo off
echo ========================================
echo   StockPredict AI - Backend Server
echo ========================================
echo.

echo Checking for virtual environment...
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
    echo.
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Checking for dependencies...
pip show flask >nul 2>&1
if errorlevel 1 (
    echo Installing Python dependencies...
    pip install -r requirements.txt
    echo.
)

echo Starting prediction API server...
echo Server will run on http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

python prediction_server.py
