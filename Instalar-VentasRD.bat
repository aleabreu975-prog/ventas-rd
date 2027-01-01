@echo off
chcp 65001 >nul
setlocal

echo ========================================================
echo    Instalador de VentasRD (Bandera Dominicana)
echo ========================================================
echo.

set "SRC=%~dp0"
set "APPDIR=%LOCALAPPDATA%\VentasRD"

if not exist "%SRC%VentasRD-Portable.html" (
    echo [ERROR] No se encontro VentasRD-Portable.html en esta carpeta.
    echo Extrae primero todo el contenido del ZIP antes de ejecutar el instalador.
    echo.
    pause
    exit /b 1
)

echo [1/4] Copiando archivos a "%APPDIR%"...
if not exist "%APPDIR%" mkdir "%APPDIR%"
copy /Y "%SRC%VentasRD-Portable.html" "%APPDIR%\VentasRD-Portable.html" >nul
if exist "%SRC%icons\VentasRD.ico" (
    copy /Y "%SRC%icons\VentasRD.ico" "%APPDIR%\VentasRD.ico" >nul
) else if exist "%SRC%VentasRD.ico" (
    copy /Y "%SRC%VentasRD.ico" "%APPDIR%\VentasRD.ico" >nul
)
if exist "%SRC%Desinstalar-VentasRD.bat" (
    copy /Y "%SRC%Desinstalar-VentasRD.bat" "%APPDIR%\Desinstalar-VentasRD.bat" >nul
)

echo [2/4] Buscando navegador compatible (Edge / Chrome)...
set "BROWSER="
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" set "BROWSER=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if not defined BROWSER if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "BROWSER=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined BROWSER if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "BROWSER=%LocalAppData%\Google\Chrome\Application\chrome.exe"

echo [3/4] Creando accesos directos con el icono de la bandera dominicana...
powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$appDir = [Environment]::GetFolderPath('LocalApplicationData') + '\VentasRD';" ^
  "$htmlPath = $appDir + '\VentasRD-Portable.html';" ^
  "$icoPath = $appDir + '\VentasRD.ico';" ^
  "$fileUri = ([System.Uri]$htmlPath).AbsoluteUri;" ^
  "$browser = $env:BROWSER;" ^
  "$ws = New-Object -ComObject WScript.Shell;" ^
  "$targets = @(([Environment]::GetFolderPath('Desktop') + '\VentasRD.lnk'), ([Environment]::GetFolderPath('Programs') + '\VentasRD.lnk'));" ^
  "foreach ($t in $targets) {" ^
  "  $s = $ws.CreateShortcut($t);" ^
  "  if ($browser -and (Test-Path $browser)) {" ^
  "    $s.TargetPath = $browser;" ^
  "    $s.Arguments = '--app=\"' + $fileUri + '\" --window-size=1280,820';" ^
  "  } else {" ^
  "    $s.TargetPath = $htmlPath;" ^
  "  }" ^
  "  $s.WorkingDirectory = $appDir;" ^
  "  $s.Description = 'VentasRD - Ventas, Inventario, Cotizaciones, QR y WhatsApp';" ^
  "  if (Test-Path $icoPath) { $s.IconLocation = $icoPath + ',0'; }" ^
  "  $s.Save();" ^
  "}"

if errorlevel 1 (
    echo [AVISO] No se pudieron crear los accesos directos automaticamente.
    echo Puedes abrir directamente: "%APPDIR%\VentasRD-Portable.html"
    pause
    exit /b 1
)

echo [4/4] ¡Instalacion completada con exito!
echo.
echo Se creo el acceso directo "VentasRD" con la bandera dominicana en:
echo   - Tu Escritorio
echo   - Tu Menu Inicio
echo.
echo Tus datos se guardan localmente en este dispositivo.
echo Usa "Backup y Ajustes" dentro de la app para hacer respaldos JSON o USB.
echo.

set /p "OPEN_NOW=¿Deseas abrir VentasRD ahora? (S/N): "
if /I "%OPEN_NOW%"=="S" (
    if defined BROWSER (
        powershell -NoProfile -ExecutionPolicy Bypass -Command "$u = ([System.Uri]($env:LOCALAPPDATA + '\VentasRD\VentasRD-Portable.html')).AbsoluteUri; Start-Process -FilePath $env:BROWSER -ArgumentList @('--app=\"' + $u + '\"', '--window-size=1280,820')"
    ) else (
        start "" "%APPDIR%\VentasRD-Portable.html"
    )
)

endlocal
