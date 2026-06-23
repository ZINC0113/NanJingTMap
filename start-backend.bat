@echo off
title 金陵寻迹 - 后端 Spring Boot

:: 切换到脚本所在目录的 backend 文件夹
cd /d "%~dp0backend"

echo.
echo ============================================
echo   金陵寻迹 - 后端启动中...
echo   当前目录: %cd%
echo   端口: 8080
echo   数据库: MySQL nanjing_tourism
echo ============================================
echo.
echo 正在启动，请稍候...
echo (看到 "Started NanJingApplication" 即启动完成)
echo.

:: 先尝试系统 mvn，失败则用 mvnw
where mvn >nul 2>&1
if %errorlevel%==0 (
    echo 使用系统 Maven 启动...
    mvn spring-boot:run
) else (
    echo 使用 Maven Wrapper 启动...
    call mvnw.cmd spring-boot:run
)

echo.
echo ============================================
echo   后端已停止运行
echo ============================================
pause
