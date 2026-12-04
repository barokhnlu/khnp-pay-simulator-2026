@echo off
chcp 65001 > nul
title 2026 KHNP Pay Simulator - Version Manager
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\version-manager.ps1"
pause
