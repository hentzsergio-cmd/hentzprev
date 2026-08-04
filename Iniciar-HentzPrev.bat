@echo off
chcp 65001 >nul
title HentzPrev — Sistema de Auditoria Previdenciária
cd /d "%~dp0"

echo.
echo  ╔══════════════════════════════════════╗
echo  ║   HentzPrev — Auditoria Previdenciária ║
echo  ╚══════════════════════════════════════╝
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Instale a versao 22 ou superior em https://nodejs.org
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 (
    echo [ERRO] Falha ao instalar dependencias.
    pause
    exit /b 1
  )
)

for /f "tokens=5" %%P in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do (
  echo Liberando porta 5173 ^(PID %%P^)...
  taskkill /F /PID %%P >nul 2>&1
)

echo Abrindo o navegador em http://localhost:5173
start "" http://localhost:5173

echo Iniciando HentzPrev...
echo.
call npm run dev

if errorlevel 1 (
  echo.
  echo [ERRO] Servidor encerrado com erro.
  pause
)
