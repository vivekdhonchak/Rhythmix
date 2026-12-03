@echo off
title Spotify Replica Launcher

echo Starting Spotify Replica...

REM Start backend
start "Spotify Backend" cmd /k "cd /d ""%~dp0backend"" && node server.js"

REM Give backend a moment to start
timeout /t 2 /nobreak >nul

REM Start frontend
start "Spotify Frontend" cmd /k "cd /d ""%~dp0"" && npm run dev"

REM Open the website
timeout /t 3 /nobreak >nul
start "" "http://localhost:5173/"

exit
