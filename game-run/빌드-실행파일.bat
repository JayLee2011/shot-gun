@echo off
chcp 65001 >nul
title 게임 실행 파일 생성기
color 0B

echo.
echo ================================================================
echo     Counter-Strike 게임 실행 파일 생성
echo ================================================================
echo.

REM Node.js 확인
where node >nul 2>&1
if %errorlevel% neq 0 (
    echo [오류] Node.js가 설치되어 있지 않습니다!
    echo.
    echo 실행 파일을 만들려면 Node.js가 필요합니다.
    echo 하지만 게임 자체는 Node.js 없이도 실행됩니다!
    echo.
    echo Node.js 설치: https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [1/3] 패키지 설치 중...
call npm install
if %errorlevel% neq 0 (
    echo.
    echo [오류] 패키지 설치 실패!
    pause
    exit /b 1
)

echo.
echo [2/3] pkg 설치 중...
call npm install -g pkg
if %errorlevel% neq 0 (
    echo [경고] pkg 전역 설치 실패, 로컬 설치 시도...
    call npm install pkg --save-dev
)

echo.
echo [3/3] 실행 파일 생성 중...
call npm run build

if exist "game.exe" (
    echo.
    echo ================================================================
    echo     ✅ 실행 파일 생성 완료!
    echo ================================================================
    echo.
    echo 생성된 파일: game.exe
    echo.
    echo 이제 game.exe를 더블클릭하면 Node.js 없이도 게임이 실행됩니다!
    echo.
) else (
    echo.
    echo [경고] 실행 파일 생성 실패
    echo 대신 node server.js 명령으로 실행하세요.
    echo.
)

pause


