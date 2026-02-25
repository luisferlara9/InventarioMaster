@echo off
echo ========================================
echo Sistema de Gestion de Inventario
echo Configuracion Automatica
echo ========================================
echo.

REM Verificar Node.js
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js no esta instalado
    echo Por favor instala Node.js desde https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js detectado: 
node -v
echo.

REM Crear archivo .env
if not exist .env (
    echo [INFO] Creando archivo .env...
    copy .env.example .env
    echo [OK] Archivo .env creado
    echo [ATENCION] Por favor edita .env con tus credenciales
    echo.
) else (
    echo [OK] Archivo .env ya existe
    echo.
)

REM Instalar dependencias
echo [INFO] Instalando dependencias...
echo.

echo [1/3] Instalando dependencias raiz...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Error al instalar dependencias raiz
    pause
    exit /b 1
)

echo [2/3] Instalando dependencias backend...
cd backend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Error al instalar dependencias backend
    pause
    exit /b 1
)
cd ..

echo [3/3] Instalando dependencias frontend...
cd frontend
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Error al instalar dependencias frontend
    pause
    exit /b 1
)
cd ..

echo.
echo [OK] Todas las dependencias instaladas correctamente
echo.

REM Crear directorio uploads
if not exist backend\uploads (
    mkdir backend\uploads
    echo [OK] Directorio uploads creado
)

echo.
echo ========================================
echo Configuracion Completada!
echo ========================================
echo.
echo Proximos pasos:
echo.
echo 1. Edita el archivo .env con tus credenciales
echo 2. Configura la base de datos:
echo    mysql -u root -p ^< database\schema.sql
echo    mysql -u root -p ^< database\seeders\001_default_users.sql
echo.
echo 3. Inicia el sistema:
echo    npm run dev
echo.
echo 4. Abre http://localhost:5173 en tu navegador
echo.
echo Credenciales por defecto:
echo   Email: director@inventario.com
echo   Password: Admin123!
echo.
echo Para mas informacion, consulta README.md
echo.
pause
