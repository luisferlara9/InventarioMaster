#!/bin/bash

echo "🚀 Configurando Sistema de Gestión de Inventario..."
echo ""

# Colores para output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Verificar Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js no está instalado${NC}"
    echo "Por favor instala Node.js 18 o superior desde https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js versión 18 o superior es requerida${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) detectado${NC}"

# Verificar MySQL
if ! command -v mysql &> /dev/null; then
    echo -e "${YELLOW}⚠️  MySQL no está instalado${NC}"
    echo "Puedes usar Docker o instalar MySQL manualmente"
fi

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}📝 Creando archivo .env...${NC}"
    cp .env.example .env
    echo -e "${GREEN}✅ Archivo .env creado${NC}"
    echo -e "${YELLOW}⚠️  Por favor edita .env con tus credenciales${NC}"
else
    echo -e "${GREEN}✅ Archivo .env ya existe${NC}"
fi

# Instalar dependencias del backend
echo ""
echo -e "${YELLOW}📦 Instalando dependencias del backend...${NC}"
cd backend
npm install
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencias del backend instaladas${NC}"
else
    echo -e "${RED}❌ Error al instalar dependencias del backend${NC}"
    exit 1
fi
cd ..

# Instalar dependencias del frontend
echo ""
echo -e "${YELLOW}📦 Instalando dependencias del frontend...${NC}"
cd frontend
npm install
if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ Dependencias del frontend instaladas${NC}"
else
    echo -e "${RED}❌ Error al instalar dependencias del frontend${NC}"
    exit 1
fi
cd ..

# Crear directorio de uploads
echo ""
echo -e "${YELLOW}📁 Creando directorio de uploads...${NC}"
mkdir -p backend/uploads
echo -e "${GREEN}✅ Directorio de uploads creado${NC}"

# Configurar base de datos
echo ""
echo -e "${YELLOW}🗄️  Configuración de base de datos${NC}"
echo "Para configurar la base de datos, ejecuta:"
echo ""
echo "  mysql -u root -p < database/schema.sql"
echo "  mysql -u root -p < database/seeders/001_default_users.sql"
echo ""
echo "O usa Docker:"
echo "  docker-compose up -d mysql"
echo ""

# Generar JWT Secret
echo -e "${YELLOW}🔐 Generando JWT Secret...${NC}"
JWT_SECRET=$(node -e "console.log(require('crypto').randomBytes(64).toString('hex'))")
echo ""
echo "Agrega esto a tu archivo .env:"
echo "JWT_SECRET=$JWT_SECRET"
echo ""

# Instrucciones finales
echo ""
echo -e "${GREEN}✨ Configuración completada!${NC}"
echo ""
echo "Próximos pasos:"
echo ""
echo "1. Edita el archivo .env con tus credenciales"
echo "2. Configura la base de datos (ver instrucciones arriba)"
echo ""
echo "3. Inicia todo el sistema con un solo comando:"
echo -e "   ${GREEN}npm run dev${NC}"
echo ""
echo "   Esto iniciará automáticamente:"
echo "   - Backend en http://localhost:3000"
echo "   - Frontend en http://localhost:5173"
echo ""
echo "4. Abre http://localhost:5173 en tu navegador"
echo ""
echo "Credenciales por defecto:"
echo "  Email: director@inventario.com"
echo "  Password: Admin123!"
echo ""
echo -e "${YELLOW}⚠️  Recuerda cambiar la contraseña en producción!${NC}"
echo ""
echo "Comandos útiles:"
echo "  npm run dev          - Iniciar desarrollo"
echo "  npm run docker:up    - Usar Docker"
echo "  npm test             - Ejecutar tests"
echo ""
echo "Para más información, consulta:"
echo "  - README.md"
echo "  - INICIO_RAPIDO.md"
echo ""
