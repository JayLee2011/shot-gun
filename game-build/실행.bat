@echo off
chcp 65001 >nul
echo ========================================
echo     Counter-Strike 멀티플레이어 게임
echo ========================================
echo.
echo 게임 서버를 시작합니다...
echo.
echo 브라우저에서 http://localhost:3000 으로 접속하세요!
echo.
echo 종료하려면 Ctrl+C를 누르세요.
echo ========================================
echo.

REM Node.js가 설치되어 있는지 확인
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [오류] Node.js가 설치되어 있지 않습니다!
    echo Node.js를 설치해주세요: https://nodejs.org/
    pause
    exit /b 1
)

REM 패키지가 설치되어 있지 않으면 설치
if not exist "node_modules" (
    echo 패키지를 설치하는 중...
    call npm install
    if %errorlevel% neq 0 (
        echo [오류] 패키지 설치 실패!
        pause
        exit /b 1
    )
)

REM 서버 시작
node server.js

pause


