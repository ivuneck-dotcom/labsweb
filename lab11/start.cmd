@echo off
setlocal
chcp 65001 >nul
title Weather 11
cd /d "%~dp0" || exit /b 1
if not exist ".env" copy /y ".env.example" ".env" >nul
if not exist ".env" goto failed
findstr /x /c:"DB_PASSWORD=" ".env" >nul
if not errorlevel 1 (
 echo Укажи пароль PostgreSQL в строке DB_PASSWORD=, сохрани файл и закрой Блокнот.
 start "" /wait notepad.exe "%CD%\.env"
)
findstr /x /c:"DB_PASSWORD=" ".env" >nul
if not errorlevel 1 goto failed
for /f "tokens=2 delims==" %%P in ('findstr /b "PORT=" ".env"') do set "PORT=%%P"
powershell.exe -NoProfile -Command "$url='http://127.0.0.1:'+[int]$env:PORT+'/'; try { $page=Invoke-WebRequest -UseBasicParsing $url -TimeoutSec 3; if ($page.Content -match 'WeatherDash') { $null=Invoke-RestMethod ($url+'api/cities') -TimeoutSec 4; Write-Host $url; if(!$env:WEATHER_TEST){Start-Process $url}; exit 0 } }catch{}; exit 1"
if not errorlevel 1 exit /b 0
if exist "%ProgramFiles%\nodejs\node.exe" set "PATH=%ProgramFiles%\nodejs;%PATH%"
where node.exe >nul 2>nul || goto failed
if not exist "node_modules\express\package.json" goto install
if exist "node_modules\pg\package.json" goto ready
:install
call npm.cmd ci --no-audit --no-fund
if errorlevel 1 goto failed
:ready
echo Оставь это окно открытым. Для остановки нажми Enter.
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $url='http://127.0.0.1:'+[int]$env:PORT+'/'; $p=Start-Process -FilePath 'node.exe' -ArgumentList '--env-file=.env src/server.js' -NoNewWindow -PassThru; try { for($i=0;$i -lt 40;$i++){Start-Sleep -Milliseconds 300; if($p.HasExited){throw 'Server stopped'}; try{$null=Invoke-RestMethod ($url+'api/cities') -TimeoutSec 4; break}catch{if($i -eq 39){throw}} }; if($p.HasExited){throw 'Port already in use'}; Write-Host $url; if(!$env:WEATHER_TEST){Start-Process $url; Read-Host 'Enter - stop'} } finally {if(!$p.HasExited){$p.Kill(); $p.WaitForExit()}}"
if errorlevel 1 goto failed
exit /b 0
:failed
echo Проверь установку программ, настройки .env и доступность базы PostgreSQL. См. README.md.
if not defined WEATHER_TEST pause
exit /b 1
