@echo off
title A1-tomation_BCGA
rem ============================================================
rem  A1-tomation_BCGA - Troca Automatica de Mesa (Bambu Lab A1)
rem  Abre o aplicativo em janela propria (modo app, sem barra
rem  de navegador). Requer Edge ou Chrome; senao usa o padrao.
rem ============================================================

cd /d "%~dp0"

rem Converte o caminho em URL file:/// percent-encodada (acentos
rem e espacos no caminho quebram o modo --app sem isso).
set "URL="
for /f "delims=" %%u in ('powershell -NoProfile -Command "([System.Uri](Join-Path (Get-Location).Path 'index.html')).AbsoluteUri"') do set "URL=%%u"
if not defined URL set "URL=index.html"

if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="%URL%"
    exit /b
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app="%URL%"
    exit /b
)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="%URL%"
    exit /b
)
if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" --app="%URL%"
    exit /b
)

rem Fallback: navegador padrao (com barra de endereco)
start "" "index.html"
