@echo off
echo Starting Microservices Architecture...
echo.

echo ========================================
echo Step 1: Starting Eureka Server (Port 8761)
echo ========================================
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\Service_Registry"
start "Eureka Server" cmd /k "mvn spring-boot:run"

echo Waiting 30 seconds for Eureka Server to start...
timeout /t 30 /nobreak

echo.
echo ========================================
echo Step 2: Starting All Microservices
echo ========================================

echo Starting Book Management (Port 9091)...
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\Book_Management"
start "Book Management" cmd /k "mvn spring-boot:run"

echo Starting User Management (Port 9095)...
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\User_Management"
start "User Management" cmd /k "mvn spring-boot:run"

echo Starting Order Management (Port 9093)...
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\Order_Management"
start "Order Management" cmd /k "mvn spring-boot:run"

echo Starting Inventory Management (Port 9092)...
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\Inventory_Management"
start "Inventory Management" cmd /k "mvn spring-boot:run"

echo Starting Review Management (Port 9094)...
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\Review_Management"
start "Review Management" cmd /k "mvn spring-boot:run"

echo Starting User Information (Port 9096)...
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\User_Information"
start "User Information" cmd /k "mvn spring-boot:run"

echo Waiting 45 seconds for all microservices to start...
timeout /t 45 /nobreak

echo.
echo ========================================
echo Step 3: Starting API Gateway (Port 8080)
echo ========================================
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip\Microservice\API_Gateway"
start "API Gateway" cmd /k "mvn spring-boot:run"

echo.
echo ========================================
echo Step 4: Starting React Frontend (Port 5173)
echo ========================================
cd /d "c:\Users\2431032\Downloads\DBMS_zip\DBMS_zip"
start "React Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo All services started!
echo ========================================
echo.
echo Check Eureka Dashboard: http://localhost:8761
echo API Gateway: http://localhost:8080
echo React Frontend: http://localhost:5173
echo.
pause