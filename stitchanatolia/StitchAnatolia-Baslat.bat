@echo off
REM StitchAnatolia - kendi penceresinde acar (Chrome veya Edge)
set "APP=%~dp0index.html"
where chrome >nul 2>nul && (start "" chrome --app="file:///%APP:\=/%" & exit /b)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app="file:///%APP:\=/%" & exit /b)
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app="file:///%APP:\=/%" & exit /b)
start "" "%APP%"
