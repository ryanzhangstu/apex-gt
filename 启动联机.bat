@echo off
title APEX GT - LAN Server
cd /d "%~dp0"
set HOST=0.0.0.0
node server.cjs --open
pause
