@echo off
rem ============================================================
rem  ESPADIM - atalho para abrir o sistema
rem  1) verifica se o servidor esta no ar (porta 8090)
rem  2) se nao estiver, inicia o serve.ps1 em segundo plano
rem  3) espera responder e abre o navegador automaticamente
rem ============================================================
setlocal
set "PORT=8090"
set "URL=http://127.0.0.1:%PORT%/"
set "PSSCRIPT=%~dp0serve.ps1"

echo.
echo   ESPADIM - verificando o servidor na porta %PORT% ...
echo.

rem --- servidor ja respondeu? ---
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "try { $r = Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch { }; exit 1"
if %ERRORLEVEL% EQU 0 (
  echo   Servidor ja esta no ar. Abrindo o navegador...
  start "" "%URL%"
  exit /b 0
)

rem --- inicia o servidor em janela propria, sem bloquear ---
echo   Servidor parado. Iniciando...
start "ESPADIM - servidor" powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%PSSCRIPT%"

rem --- espera ate responder (max 20 tentativas) ---
set /a TRY=0
:ESPERA
timeout /t 1 /nobreak >nul
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "try { $r = Invoke-WebRequest -Uri '%URL%' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { exit 0 } } catch { }; exit 1"
if %ERRORLEVEL% EQU 0 goto ABRE
set /a TRY+=1
if %TRY% LSS 20 goto ESPERA

echo.
echo   Nao foi possivel iniciar o servidor. Verifique se a porta %PORT% esta livre.
echo.
pause
exit /b 1

:ABRE
echo   Servidor no ar. Abrindo ESPADIM...
start "" "%URL%"
exit /b 0
