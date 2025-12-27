@echo off
chcp 65001 >nul
title Counter-Strike 멀티플레이어 게임 서버
color 0A

echo.
echo ================================================================
echo     Counter-Strike 멀티플레이어 게임 서버
echo ================================================================
echo.

REM Node.js 확인
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [오류] Node.js가 설치되어 있지 않습니다!
    echo.
    echo Node.js를 설치해주세요: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [1/2] Node.js 버전 확인...
node --version
echo.

REM 패키지 설치
if not exist "node_modules" (
    echo [2/2] 패키지를 설치하는 중... (처음 실행 시에만 표시됩니다)
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo [오류] 패키지 설치 실패!
        echo.
        pause
        exit /b 1
    )
    echo.
)

echo ================================================================
echo     서버를 시작합니다...
echo ================================================================
echo.
echo 브라우저에서 다음 주소로 접속하세요:
echo.
echo     http://localhost:3000
echo.
echo 또는 다른 컴퓨터에서 접속하려면:
echo.
echo     http://[이 컴퓨터의 IP 주소]:3000
echo.
echo ================================================================
echo 종료하려면 Ctrl+C를 누르세요.
echo ================================================================
echo.

node server.js

echo.
echo 서버가 종료되었습니다.
pause


