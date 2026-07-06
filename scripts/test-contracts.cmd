@echo off
setlocal
echo Odra contract tests require Linux (casper-types uses Unix-only APIs).
echo Running tests in Docker...
docker build -t casper-mind-contracts "%~dp0..\contracts"
if errorlevel 1 exit /b 1
docker run --rm casper-mind-contracts
exit /b %errorlevel%
