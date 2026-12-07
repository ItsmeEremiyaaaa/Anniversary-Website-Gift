@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>&1
if errorlevel 1 goto python
py -3 serve.py
if not errorlevel 1 exit /b
goto end
:python
where python >nul 2>&1
if errorlevel 1 goto missing
python serve.py
if not errorlevel 1 exit /b
goto end
:missing
echo Python 3 is required. You can also open the standalone HTML in Chrome.
:end
pause
