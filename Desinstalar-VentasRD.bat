@echo off
chcp 65001 >nul
setlocal

echo ========================================================
echo    Desinstalador de VentasRD
echo ========================================================
echo.
echo Esto eliminara los accesos directos y archivos del programa.
echo (Tus respaldos JSON guardados aparte no se borran.)
echo.
set /p "CONF=¿Deseas continuar? (S/N): "
if /I not "%CONF%"=="S" exit /b 0

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$d = [Environment]::GetFolderPath('Desktop') + '\VentasRD.lnk';" ^
  "$m = [Environment]::GetFolderPath('Programs') + '\VentasRD.lnk';" ^
  "if (Test-Path $d) { Remove-Item -Force $d };" ^
  "if (Test-Path $m) { Remove-Item -Force $m };"

set "APPDIR=%LOCALAPPDATA%\VentasRD"
if exist "%APPDIR%" (
    del /Q "%APPDIR%\VentasRD-Portable.html" >nul 2>&1
    del /Q "%APPDIR%\VentasRD.ico" >nul 2>&1
)

echo.
echo Accesos directos eliminados. Listo.
pause
endlocal
