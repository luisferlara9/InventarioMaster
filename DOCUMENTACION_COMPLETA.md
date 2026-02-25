# 📚 Documentación Completa - Sistema de Inventario InventoryPro

**© 2026 InventoryPro - Sistema de Gestión de Inventario**  
**Soluciones Tecnológicas e Innovación (SolTecIn)**

---

## 📋 Tabla de Contenidos

1. [Introducción](#1-introducción)
2. [Inicio Rápido](#2-inicio-rápido)
3. [Arquitectura del Sistema](#3-arquitectura-del-sistema)
4. [Módulos del Sistema](#4-módulos-del-sistema)
5. [Diseño UI/UX](#5-diseño-uiux)
6. [Formato de Números](#6-formato-de-números)
7. [Código de Barras](#7-código-de-barras)
8. [Base de Datos](#8-base-de-datos)
9. [API REST](#9-api-rest)
10. [Seguridad](#10-seguridad)
11. [Despliegue](#11-despliegue)
12. [Solución de Problemas](#12-solución-de-problemas)

---

## 1. Introducción

### 1.1 Descripción General

InventoryPro es un sistema completo de gestión de inventario desarrollado con tecnologías modernas.
Permite administrar artículos, categorías, usuarios y generar reportes en tiempo real.

### 1.2 Características Principales

- ✅ Gestión completa de inventario (CRUD)
- ✅ Sistema de usuarios con roles (Director/Auxiliar)
- ✅ Códigos de barras visuales e imprimibles
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Exportación e importación masiva (Excel)
- ✅ Historial de cambios y auditoría
- ✅ Diseño moderno y responsive
- ✅ Formato de números colombiano

### 1.3 Tecnologías

**Backend:** Node.js, Express.js, MySQL, JWT, bcrypt  
**Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Zustand, Recharts

---


## 2. Inicio Rápido

### 2.1 Requisitos Previos
- Node.js >= 18.0.0
- MySQL >= 8.0
- npm >= 9.0.0

### 2.2 Instalación

```bash
# Clonar repositorio
git clone [url-repositorio]
cd InventarioMaster

# Instalar dependencias
npm install

# Configurar base de datos
mysql -u root -p < database/schema.sql
mysql -u root -p inventario_db < database/seeders/001_default_users.sql
mysql -u root -p inventario_db < database/migrations/add_codigo_barras.sql
```

### 2.3 Configuración

**Backend (.env):**
```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=inventario_db
JWT_SECRET=tu_secreto_jwt_muy_seguro
NODE_ENV=development
```

**Frontend (.env):**
```
VITE_API_URL=http://localhost:3000/api
```

### 2.4 Ejecución

```bash
npm run dev  # Inicia todo el sistema
```

### 2.5 Acceso
- URL: http://localhost:5173
- Email: director@inventario.com
- Contraseña: Admin123!


## 3. Arquitectura del Sistema

### 3.1 Arquitectura General

```
┌─────────────────────────────────────────────┐
│           FRONTEND (React + TS)             │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │ Pages   │  │ Store   │  │ Services│    │
│  └─────────┘  └─────────┘  └─────────┘    │
└──────────────────┬──────────────────────────┘
                   │ HTTP/REST
┌──────────────────▼──────────────────────────┐
│          BACKEND (Node.js + Express)        │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐    │
│  │Controllers│ │Services │ │Repository│    │
│  └─────────┘  └─────────┘  └─────────┘    │
└──────────────────┬──────────────────────────┘
                   │ SQL
┌──────────────────▼──────────────────────────┐
│              DATABASE (MySQL)               │
│  usuarios | categorias | articulos          │
└─────────────────────────────────────────────┘
```

### 3.2 Patrón de Diseño

**Arquitectura en 3 Capas:**
1. **Controllers**: Manejo de peticiones HTTP
2. **Services**: Lógica de negocio
3. **Repositories**: Acceso a datos

### 3.3 Estructura de Carpetas

```
InventarioMaster/
├── backend/
│   ├── src/
│   │   ├── config/         # Configuración DB y JWT
│   │   ├── controllers/    # Controladores
│   │   ├── services/       # Lógica de negocio
│   │   ├── repositories/   # Acceso a datos
│   │   ├── middlewares/    # Auth y errores
│   │   └── routes/         # Rutas API
│   └── uploads/            # Archivos subidos
├── frontend/
│   ├── src/
│   │   ├── layouts/        # Layout principal
│   │   ├── pages/          # Páginas
│   │   ├── services/       # API y auth
│   │   ├── store/          # Estado global
│   │   ├── styles/         # CSS moderno
│   │   ├── types/          # TypeScript types
│   │   └── utils/          # Utilidades
│   └── public/
├── database/
│   ├── schema.sql          # Esquema completo
│   ├── migrations/         # Migraciones
│   └── seeders/            # Datos iniciales
└── docs/                   # Documentación
```


## 4. Módulos del Sistema

### 4.1 Dashboard

**Características:**
- Estadísticas en tiempo real
- Gráficos interactivos (barras y circular)
- Cards con métricas principales
- Valor total del inventario
- Distribución por categoría y estado

**Métricas Mostradas:**
- Total de artículos
- Artículos activos
- En mantenimiento
- Inactivos
- Valor total del inventario
- Artículos por categoría
- Distribución por estado

### 4.2 Gestión de Auxiliares

**Funcionalidades:**
- ✅ Crear auxiliar con formulario completo
- ✅ Editar información del auxiliar
- ✅ Eliminar auxiliar
- ✅ Activar/Desactivar auxiliar
- ✅ Ver detalles completos
- ✅ Exportar a Excel
- ✅ Carga masiva desde Excel
- ✅ Generar plantilla Excel

**Campos del Formulario:**
- Tipo de Documento (CC, CE, TI, Pasaporte)
- Número de Documento (único)
- Nombre y Apellido
- Género (Masculino, Femenino, Otro)
- Fecha de Nacimiento (con cálculo automático de edad)
- Ciudad y Dirección
- Correo Electrónico (único)
- Contraseña (encriptada con bcrypt)
- Foto de Perfil (PNG/JPG, máx 2MB)

**Validaciones:**
- No duplicados de documento
- No duplicados de email
- Formato de email válido
- Contraseña mínimo 6 caracteres
- Imagen máximo 2MB

### 4.3 Gestión de Categorías

**Funcionalidades:**
- ✅ Crear categoría
- ✅ Editar categoría
- ✅ Eliminar categoría (si no tiene artículos)
- ✅ Ver lista de categorías
- ✅ Buscar categorías

**Campos:**
- Nombre (único)
- Detalle/Descripción

### 4.4 Gestión de Inventario

**Funcionalidades:**
- ✅ Crear artículo
- ✅ Editar artículo (solo Director)
- ✅ Eliminar artículo (solo Director)
- ✅ Ver código de barras visual
- ✅ Imprimir código de barras
- ✅ Exportar inventario a Excel
- ✅ Filtrar por estado
- ✅ Buscar artículos

**Campos del Artículo:**
- Código de Barras (auto-generado o manual)
- Nombre
- Detalles/Descripción
- Valor (formato colombiano: $37.500.000)
- Stock
- Ubicación física
- Categoría
- Estado
- Foto (PNG/JPG, máx 2MB)

**Estados de Artículo:**
- **Activo**: Disponible para uso
- **Inactivo**: No disponible temporalmente
- **Dado de Baja**: Eliminado del inventario
- **Sin Asignar**: Nuevo, sin asignar
- **Asignado**: Asignado a alguien
- **Mantenimiento**: En reparación


## 5. Diseño UI/UX

### 5.1 Sistema de Diseño Moderno

**Características:**
- ✅ Gradientes vibrantes (azul → púrpura → rosa)
- ✅ Efectos glassmorphism (vidrio esmerilado)
- ✅ Animaciones suaves en todos los elementos
- ✅ Botones con gradientes animados
- ✅ Cards interactivas con elevación
- ✅ Badges animados con gradientes
- ✅ Scrollbar personalizado
- ✅ Responsive completo

**Paleta de Colores:**
```
Primarios:
- Azul: #3b82f6
- Púrpura: #8b5cf6
- Rosa: #ec4899

Secundarios:
- Verde: #10b981
- Naranja: #f59e0b
- Rojo: #ef4444
```

**Gradientes Principales:**
```css
- Azul → Púrpura: from-blue-600 to-purple-600
- Verde → Esmeralda: from-green-500 to-emerald-600
- Naranja → Ámbar: from-orange-500 to-amber-600
- Rojo → Rosa: from-red-500 to-pink-600
```

### 5.2 Componentes

**Botones:**
- Primary: Gradiente azul-púrpura con hover
- Secondary: Blanco con borde
- Danger: Gradiente rojo-rosa

**Cards:**
- Glassmorphism con backdrop-blur
- Sombras elevadas
- Hover con transformación

**Tablas:**
- Headers con gradiente
- Rows con hover interactivo
- Responsive con scroll horizontal

**Modales:**
- Overlay con blur
- Animación slideUp
- Click fuera para cerrar

### 5.3 Animaciones

```css
fadeIn: Aparición suave (300ms)
slideUp: Deslizamiento desde abajo (400ms)
slideDown: Deslizamiento desde arriba (400ms)
pulse: Pulsación continua (2s)
scale: Escala al hover (110%)
```

### 5.4 Responsive Design

**Breakpoints:**
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

**Adaptaciones:**
- Sidebar colapsable en móvil
- Grid responsive (1-2-4 columnas)
- Tablas con scroll horizontal
- Modales adaptables
- Tipografía escalable


## 6. Formato de Números

### 6.1 Formato Colombiano Implementado

**Antes vs Ahora:**
```
Antes:  37500000.00  ❌
        37,500,000   ❌

Ahora:  37.500.000   ✅
        $37.500.000  ✅
```

### 6.2 Funciones de Formateo

**Archivo:** `frontend/src/utils/formatters.ts`

**formatCurrency(value, decimals)**
```typescript
formatCurrency(37500000, 0)  // "37.500.000"
formatCurrency(1500.50, 2)   // "1.500,50"
```

**formatCOP(value, decimals)**
```typescript
formatCOP(37500000)     // "$37.500.000"
formatCOP(1500.50, 2)   // "$1.500,50"
```

**formatNumber(value)**
```typescript
formatNumber(1500)  // "1.500"
```

### 6.3 Uso en Componentes

```typescript
import { formatCOP } from '@/utils/formatters';

// En JSX
<td>{formatCOP(articulo.valor)}</td>

// Con decimales
<td>{formatCOP(articulo.valor, 2)}</td>
```

### 6.4 Reglas de Formato

**Separadores:**
- Miles: Punto (.)
- Decimales: Coma (,)

**Ejemplos:**
```
1.000           (mil)
10.000          (diez mil)
100.000         (cien mil)
1.000.000       (un millón)
10.000.000      (diez millones)
37.500.000      (treinta y siete millones quinientos mil)
```

**Con Decimales:**
```
1.500,50        (mil quinientos con cincuenta centavos)
37.500.000,99   (treinta y siete millones con noventa y nueve)
```


## 7. Código de Barras

### 7.1 Características

- ✅ Visualización gráfica (CODE128)
- ✅ Modal interactivo con información completa
- ✅ Funcionalidad de impresión
- ✅ Compatible con lectores estándar
- ✅ Auto-generación si se deja vacío

### 7.2 Especificaciones Técnicas

**Formato CODE128:**
```
Tipo: Alfanumérico
Ancho de barra: 2px
Altura: 80px
Valor visible: Sí
Tamaño fuente: 16px
Margen: 10px
```

### 7.3 Generación Automática

**Formato del Código:**
```
ARTxxxxxxxxrrrr

ART: Prefijo fijo
xxxxxxxx: Timestamp (últimos 8 dígitos)
rrrr: Número aleatorio (4 dígitos)

Ejemplo: ART772089890001
```

**Algoritmo:**
```javascript
const timestamp = Date.now().toString().slice(-8);
const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
const codigoBarras = `ART${timestamp}${random}`;
```

### 7.4 Uso del Sistema

**1. Crear Artículo:**
- Con pistola lectora: Escanear en el campo
- Manual: Digitar el código
- Auto-generado: Dejar el campo vacío

**2. Ver Código Visual:**
- Click en el código en la tabla
- Se abre modal con código gráfico
- Ver información del artículo

**3. Imprimir Etiqueta:**
- Abrir modal del código
- Click en botón "Imprimir"
- Imprimir etiqueta para pegar en producto

### 7.5 Compatibilidad

Compatible con:
- ✅ Lectores láser
- ✅ Lectores CCD
- ✅ Lectores 2D
- ✅ Cámaras de smartphone
- ✅ Pistolas inalámbricas

### 7.6 Librería Utilizada

**react-barcode v1.4.6**
```bash
npm install react-barcode
```

**Uso en Componente:**
```typescript
import Barcode from 'react-barcode';

<Barcode 
  value={codigo}
  format="CODE128"
  width={2}
  height={80}
  displayValue={true}
  fontSize={16}
  margin={10}
/>
```


## 8. Base de Datos

### 8.1 Esquema Completo

**Tabla: usuarios**
```sql
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tipo_documento ENUM('CC', 'CE', 'TI', 'Pasaporte') NOT NULL,
    numero_documento VARCHAR(20) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    genero ENUM('Masculino', 'Femenino', 'Otro') NOT NULL,
    fecha_nacimiento DATE NOT NULL,
    ciudad VARCHAR(100) NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    correo_electronico VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    foto_perfil VARCHAR(255) DEFAULT NULL,
    rol_id INT NOT NULL DEFAULT 2,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT DEFAULT NULL
);
```

**Tabla: categorias**
```sql
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    detalle TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES usuarios(id) ON DELETE SET NULL
);
```

**Tabla: articulos**
```sql
CREATE TABLE articulos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo_barras VARCHAR(50) UNIQUE NOT NULL,
    nombre VARCHAR(200) NOT NULL,
    detalles TEXT,
    valor DECIMAL(15, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    ubicacion VARCHAR(255) NOT NULL,
    categoria_id INT NOT NULL,
    estado ENUM('Activo', 'Inactivo', 'Dado De Baja', 'Sin Asignar', 
                'Asignado', 'Mantenimiento') NOT NULL DEFAULT 'Activo',
    foto VARCHAR(255) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT NOT NULL,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES usuarios(id) ON DELETE RESTRICT
);
```

**Tabla: articulos_historial**
```sql
CREATE TABLE articulos_historial (
    id INT AUTO_INCREMENT PRIMARY KEY,
    articulo_id INT NOT NULL,
    accion ENUM('Creado', 'Modificado', 'Eliminado', 'Cambio Estado') NOT NULL,
    campo_modificado VARCHAR(100),
    valor_anterior TEXT,
    valor_nuevo TEXT,
    usuario_id INT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (articulo_id) REFERENCES articulos(id) ON DELETE CASCADE,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE RESTRICT
);
```

### 8.2 Relaciones

```
usuarios (1) ──── (N) articulos
usuarios (1) ──── (N) categorias
categorias (1) ──── (N) articulos
articulos (1) ──── (N) articulos_historial
```

### 8.3 Índices

```sql
-- usuarios
INDEX idx_correo (correo_electronico)
INDEX idx_documento (numero_documento)
INDEX idx_rol (rol_id)

-- categorias
INDEX idx_nombre (nombre)

-- articulos
INDEX idx_codigo_barras (codigo_barras)
INDEX idx_nombre (nombre)
INDEX idx_categoria (categoria_id)
INDEX idx_estado (estado)
INDEX idx_created_by (created_by)

-- articulos_historial
INDEX idx_articulo (articulo_id)
INDEX idx_fecha (fecha)
```

### 8.4 Datos Iniciales

**Usuario Director:**
```sql
INSERT INTO usuarios VALUES (
    1, 'CC', '1234567890', 'Director', 'Sistema',
    'Masculino', '1980-01-01', 'Bogotá', 'Calle 123 #45-67',
    'director@inventario.com',
    '$2b$10$MtarActBYftT55ntfG0F4uUPU2NxMEfV3vm0piX5HzklCepht.5pm',
    NULL, 1, TRUE, NOW(), NOW(), NULL
);
```

**Contraseña:** Admin123!


## 9. API REST

### 9.1 Autenticación

**POST /api/auth/login**
```json
Request:
{
  "correo_electronico": "director@inventario.com",
  "password": "Admin123!"
}

Response:
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "usuario": {
    "id": 1,
    "nombre": "Director",
    "apellido": "Sistema",
    "correo_electronico": "director@inventario.com",
    "rol_id": 1
  }
}
```

### 9.2 Endpoints de Usuarios

**GET /api/usuarios**
- Descripción: Obtener lista de auxiliares
- Auth: Requerida (Director)
- Response: Array de usuarios

**POST /api/usuarios**
- Descripción: Crear nuevo auxiliar
- Auth: Requerida (Director)
- Body: Datos del usuario

**PUT /api/usuarios/:id**
- Descripción: Actualizar auxiliar
- Auth: Requerida (Director)
- Body: Datos a actualizar

**DELETE /api/usuarios/:id**
- Descripción: Eliminar auxiliar
- Auth: Requerida (Director)

**PATCH /api/usuarios/:id/toggle-active**
- Descripción: Activar/Desactivar auxiliar
- Auth: Requerida (Director)
- Body: { "activo": true/false }

**GET /api/usuarios/:id/details**
- Descripción: Ver detalles completos del auxiliar
- Auth: Requerida (Director)
- Response: Usuario + artículos creados

**POST /api/usuarios/bulk**
- Descripción: Carga masiva de auxiliares
- Auth: Requerida (Director)
- Body: { "usuarios": [...] }

**POST /api/usuarios/upload-photo**
- Descripción: Subir foto de perfil
- Auth: Requerida
- Body: FormData con archivo

### 9.3 Endpoints de Categorías

**GET /api/categorias**
- Descripción: Obtener todas las categorías
- Auth: Requerida

**POST /api/categorias**
- Descripción: Crear nueva categoría
- Auth: Requerida
- Body: { "nombre": "...", "detalle": "..." }

**PUT /api/categorias/:id**
- Descripción: Actualizar categoría
- Auth: Requerida
- Body: Datos a actualizar

**DELETE /api/categorias/:id**
- Descripción: Eliminar categoría
- Auth: Requerida
- Nota: Solo si no tiene artículos

### 9.4 Endpoints de Artículos

**GET /api/articulos**
- Descripción: Obtener todos los artículos
- Auth: Requerida

**POST /api/articulos**
- Descripción: Crear nuevo artículo
- Auth: Requerida
- Body: Datos del artículo

**PUT /api/articulos/:id**
- Descripción: Actualizar artículo
- Auth: Requerida (Solo Director)
- Body: Datos a actualizar

**DELETE /api/articulos/:id**
- Descripción: Eliminar artículo
- Auth: Requerida (Solo Director)

**GET /api/articulos/dashboard/stats**
- Descripción: Obtener estadísticas para dashboard
- Auth: Requerida
- Response: Estadísticas completas

**GET /api/articulos/:id/historial**
- Descripción: Obtener historial de cambios
- Auth: Requerida

**POST /api/articulos/upload-photo**
- Descripción: Subir foto de artículo
- Auth: Requerida
- Body: FormData con archivo

### 9.5 Headers Requeridos

```
Authorization: Bearer {token}
Content-Type: application/json
```

### 9.6 Códigos de Respuesta

```
200: OK
201: Created
400: Bad Request
401: Unauthorized
403: Forbidden
404: Not Found
500: Internal Server Error
```


## 10. Seguridad

### 10.1 Autenticación JWT

**Generación de Token:**
```javascript
const token = jwt.sign(
  { 
    id: usuario.id,
    correo_electronico: usuario.correo_electronico,
    rol_id: usuario.rol_id,
    nombre: usuario.nombre,
    apellido: usuario.apellido
  },
  process.env.JWT_SECRET,
  { expiresIn: '24h' }
);
```

**Verificación:**
```javascript
const token = req.headers.authorization?.split(' ')[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET);
req.user = decoded;
```

### 10.2 Encriptación de Contraseñas

**Hash con bcrypt:**
```javascript
const password_hash = await bcrypt.hash(password, 10);
```

**Verificación:**
```javascript
const isValid = await bcrypt.compare(password, usuario.password_hash);
```

### 10.3 Middleware de Autenticación

**Archivo:** `backend/src/middlewares/auth.middleware.js`

```javascript
export const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token no proporcionado' 
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ 
      success: false, 
      message: 'Token inválido' 
    });
  }
};
```

### 10.4 Permisos por Rol

**Director (rol_id = 1):**
- ✅ Acceso completo a todo
- ✅ CRUD de auxiliares
- ✅ CRUD de categorías
- ✅ CRUD de artículos
- ✅ Ver estadísticas
- ✅ Exportar/Importar datos

**Auxiliar (rol_id = 2):**
- ✅ Ver dashboard
- ✅ Ver categorías
- ✅ CREAR artículos
- ❌ Editar artículos
- ❌ Eliminar artículos
- ❌ Gestionar auxiliares

### 10.5 Validaciones

**Backend:**
- Validación de tipos de datos
- Validación de campos requeridos
- Validación de unicidad (email, documento)
- Validación de relaciones (FK)
- Sanitización de inputs

**Frontend:**
- Validación en tiempo real
- Mensajes de error claros
- Confirmación de acciones críticas
- Validación de formatos (email, teléfono)
- Validación de tamaños de archivo

### 10.6 Protección Adicional

**Helmet.js:**
```javascript
app.use(helmet());
```

**CORS:**
```javascript
app.use(cors({
  origin: process.env.FRONTEND_URL,
  credentials: true
}));
```

**Rate Limiting:**
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // límite de 100 requests
});
app.use('/api/', limiter);
```

### 10.7 Buenas Prácticas

- ✅ Variables de entorno para secretos
- ✅ HTTPS en producción
- ✅ Tokens con expiración
- ✅ Contraseñas hasheadas
- ✅ Validación de inputs
- ✅ Logs de auditoría
- ✅ Backup regular de DB


## 11. Despliegue

### 11.1 Preparación para Producción

**Variables de Entorno:**
```env
NODE_ENV=production
PORT=3000
DB_HOST=tu_host_produccion
DB_USER=tu_usuario
DB_PASSWORD=tu_password_seguro
DB_NAME=inventario_db
JWT_SECRET=secreto_muy_seguro_aleatorio_largo
FRONTEND_URL=https://tu-dominio.com
```

### 11.2 Build del Frontend

```bash
cd frontend
npm run build
# Archivos generados en: frontend/dist
```

### 11.3 Configuración de Nginx

```nginx
server {
    listen 80;
    server_name tu-dominio.com;

    # Frontend
    location / {
        root /var/www/inventario/frontend/dist;
        try_files $uri /index.html;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Archivos subidos
    location /uploads {
        proxy_pass http://localhost:3000/uploads;
    }
}

# Redirigir HTTP a HTTPS
server {
    listen 80;
    server_name tu-dominio.com;
    return 301 https://$server_name$request_uri;
}

# HTTPS
server {
    listen 443 ssl;
    server_name tu-dominio.com;

    ssl_certificate /etc/letsencrypt/live/tu-dominio.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/tu-dominio.com/privkey.pem;

    # ... resto de la configuración
}
```

### 11.4 PM2 para Backend

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar backend
cd backend
pm2 start src/app.js --name inventario-backend

# Ver logs
pm2 logs inventario-backend

# Reiniciar
pm2 restart inventario-backend

# Detener
pm2 stop inventario-backend

# Guardar configuración
pm2 save

# Iniciar PM2 al arrancar el sistema
pm2 startup
```

### 11.5 Configuración de MySQL

```sql
-- Crear usuario para producción
CREATE USER 'inventario_user'@'localhost' IDENTIFIED BY 'password_seguro';
GRANT ALL PRIVILEGES ON inventario_db.* TO 'inventario_user'@'localhost';
FLUSH PRIVILEGES;

-- Backup automático (cron)
0 2 * * * mysqldump -u inventario_user -p inventario_db > /backups/inventario_$(date +\%Y\%m\%d).sql
```

### 11.6 SSL con Let's Encrypt

```bash
# Instalar Certbot
sudo apt install certbot python3-certbot-nginx

# Obtener certificado
sudo certbot --nginx -d tu-dominio.com

# Renovación automática
sudo certbot renew --dry-run
```

### 11.7 Checklist de Despliegue

- [ ] Configurar variables de entorno
- [ ] Build del frontend
- [ ] Configurar Nginx
- [ ] Instalar PM2
- [ ] Configurar MySQL
- [ ] Obtener certificado SSL
- [ ] Configurar firewall
- [ ] Configurar backups automáticos
- [ ] Probar todas las funcionalidades
- [ ] Configurar monitoreo


## 12. Solución de Problemas

### 12.1 Error de Conexión a Base de Datos

**Problema:** `Cannot connect to MySQL`

**Soluciones:**
```bash
# 1. Verificar que MySQL esté corriendo
sudo systemctl status mysql
sudo systemctl start mysql

# 2. Verificar credenciales en .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=inventario_db

# 3. Probar conexión
mysql -u root -p -e "SHOW DATABASES;"

# 4. Verificar permisos
GRANT ALL PRIVILEGES ON inventario_db.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
```

### 12.2 Error de Autenticación

**Problema:** `Invalid credentials` o `Token inválido`

**Soluciones:**
```bash
# 1. Regenerar hash de contraseña
node backend/fix-password.js

# 2. Verificar JWT_SECRET en .env
JWT_SECRET=tu_secreto_muy_largo_y_seguro

# 3. Limpiar localStorage del navegador
localStorage.clear();

# 4. Verificar que el usuario existe
SELECT * FROM usuarios WHERE correo_electronico = 'director@inventario.com';
```

### 12.3 Error de CORS

**Problema:** `CORS policy error`

**Soluciones:**
```javascript
// backend/src/app.js
import cors from 'cors';

app.use(cors({
  origin: 'http://localhost:5173', // o tu dominio en producción
  credentials: true
}));
```

### 12.4 Código de Barras No Se Muestra

**Problema:** `Barcode not rendering`

**Soluciones:**
```bash
# 1. Reinstalar dependencia
cd frontend
npm install react-barcode

# 2. Verificar importación
import Barcode from 'react-barcode';

# 3. Verificar que el código existe
console.log(articulo.codigo_barras);

# 4. Limpiar caché
npm run dev -- --force
```

### 12.5 Imágenes No Se Cargan

**Problema:** `404 Not Found` en imágenes

**Soluciones:**
```bash
# 1. Verificar carpeta uploads
ls -la backend/uploads/

# 2. Verificar permisos
chmod 755 backend/uploads/

# 3. Verificar ruta en código
http://localhost:3000/uploads/${imagen}

# 4. Verificar configuración de Express
app.use('/uploads', express.static('uploads'));
```

### 12.6 Error al Exportar Excel

**Problema:** `Error generating Excel file`

**Soluciones:**
```bash
# 1. Reinstalar XLSX
cd frontend
npm install xlsx

# 2. Verificar datos
console.log(articulos);

# 3. Verificar formato
const data = articulos.map(art => ({
  'Nombre': art.nombre,
  'Valor': formatCOP(art.valor)
}));
```

### 12.7 Puerto en Uso

**Problema:** `Port 3000 is already in use`

**Soluciones:**
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID [PID] /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9

# O cambiar puerto en .env
PORT=3001
```

### 12.8 Error de Migración de Base de Datos

**Problema:** `Error executing migration`

**Soluciones:**
```bash
# 1. Verificar que la tabla existe
SHOW TABLES;

# 2. Ejecutar migración manualmente
mysql -u root -p inventario_db < database/migrations/add_codigo_barras.sql

# 3. Si falla, verificar sintaxis SQL
# 4. Hacer backup antes de migrar
mysqldump -u root -p inventario_db > backup.sql
```

### 12.9 Logs y Debugging

**Ver logs del backend:**
```bash
# Con PM2
pm2 logs inventario-backend

# Sin PM2
npm run dev:backend
```

**Ver logs del frontend:**
```bash
# Consola del navegador (F12)
# O en terminal
npm run dev:frontend
```

**Habilitar modo debug:**
```javascript
// backend/src/app.js
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}
```

### 12.10 Contacto de Soporte

Si el problema persiste:
- Email: soporte@soltecin.com
- Web: www.soltecin.com
- Documentación: Ver archivos .md en el proyecto

---

## 📞 Información de Contacto

**Desarrollado por:**  
Soluciones Tecnológicas e Innovación (SolTecIn)

**Contacto:**  
- Email: soporte@soltecin.com  
- Web: www.soltecin.com  
- Teléfono: +57 (1) 234-5678

**Soporte Técnico:**  
Lunes a Viernes: 8:00 AM - 6:00 PM  
Sábados: 9:00 AM - 1:00 PM

---

## 📝 Notas Finales

### Actualizaciones del Sistema

Para mantener el sistema actualizado:

```bash
# Actualizar dependencias
npm update

# Actualizar backend
cd backend && npm update

# Actualizar frontend
cd frontend && npm update
```

### Backup y Restauración

**Backup de Base de Datos:**
```bash
mysqldump -u root -p inventario_db > backup_$(date +%Y%m%d).sql
```

**Restaurar Base de Datos:**
```bash
mysql -u root -p inventario_db < backup_20260224.sql
```

### Monitoreo

Herramientas recomendadas:
- PM2 para monitoreo de procesos
- MySQL Workbench para base de datos
- Nginx logs para tráfico web
- Google Analytics para uso del sistema

---

## 🎉 Conclusión

InventoryPro es un sistema completo y robusto para la gestión de inventario, desarrollado con las mejores prácticas y tecnologías modernas.

**Características Destacadas:**
- ✅ Diseño moderno y responsive
- ✅ Códigos de barras visuales
- ✅ Formato de números colombiano
- ✅ Sistema de roles y permisos
- ✅ Exportación e importación masiva
- ✅ Dashboard con estadísticas en tiempo real
- ✅ Historial de cambios y auditoría
- ✅ Seguridad robusta con JWT y bcrypt

**Tecnologías:**
- React 18 + TypeScript
- Node.js + Express
- MySQL 8.0
- Tailwind CSS
- Recharts
- JWT + bcrypt

---

**© 2026 InventoryPro - Sistema de Gestión de Inventario**  
**Soluciones Tecnológicas e Innovación (SolTecIn)**  
*Todos los derechos reservados*

---

**Versión:** 1.0.0  
**Última actualización:** Febrero 2026  
**Documentación completa y actualizada**
