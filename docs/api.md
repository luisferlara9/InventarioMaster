# Documentación de API

## Base URL
```
http://localhost:3000/api
```

## Autenticación

Todas las rutas (excepto `/auth/login`) requieren un token JWT en el header:
```
Authorization: Bearer <token>
```

---

## Endpoints de Autenticación

### POST /auth/login
Iniciar sesión en el sistema.

**Request Body:**
```json
{
  "correo_electronico": "director@inventario.com",
  "password": "Admin123!"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login exitoso",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "usuario": {
      "id": 1,
      "nombre": "Director",
      "apellido": "Sistema",
      "correo_electronico": "director@inventario.com",
      "rol_id": 1,
      "foto_perfil": null
    }
  }
}
```

### POST /auth/change-password
Cambiar contraseña del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "oldPassword": "Admin123!",
  "newPassword": "NewPassword123!"
}
```

### GET /auth/profile
Obtener perfil del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

---

## Endpoints de Usuarios (Auxiliares)

### GET /usuarios
Listar todos los auxiliares de almacén.

**Permisos:** Solo Director (rol_id = 1)

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 2,
      "tipo_documento": "CC",
      "numero_documento": "1234567890",
      "nombre": "Juan",
      "apellido": "Pérez",
      "genero": "Masculino",
      "fecha_nacimiento": "1990-01-01",
      "ciudad": "Bogotá",
      "direccion": "Calle 123",
      "correo_electronico": "juan@ejemplo.com",
      "foto_perfil": "foto.jpg",
      "rol_id": 2,
      "activo": true,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### GET /usuarios/:id
Obtener un auxiliar por ID.

**Permisos:** Solo Director

### POST /usuarios
Crear un nuevo auxiliar.

**Permisos:** Solo Director

**Request Body:**
```json
{
  "tipo_documento": "CC",
  "numero_documento": "1234567890",
  "nombre": "Juan",
  "apellido": "Pérez",
  "genero": "Masculino",
  "fecha_nacimiento": "1990-01-01",
  "ciudad": "Bogotá",
  "direccion": "Calle 123 #45-67",
  "correo_electronico": "juan@ejemplo.com",
  "password": "Password123!",
  "foto_perfil": "filename.jpg"
}
```

### PUT /usuarios/:id
Actualizar un auxiliar.

**Permisos:** Solo Director

### DELETE /usuarios/:id
Eliminar un auxiliar.

**Permisos:** Solo Director

### PATCH /usuarios/:id/toggle-active
Activar/desactivar un auxiliar.

**Permisos:** Solo Director

**Request Body:**
```json
{
  "activo": false
}
```

### GET /usuarios/:id/details
Obtener detalles completos del auxiliar incluyendo artículos creados.

**Permisos:** Solo Director

### POST /usuarios/bulk
Carga masiva de auxiliares.

**Permisos:** Solo Director

**Request Body:**
```json
{
  "usuarios": [
    {
      "tipo_documento": "CC",
      "numero_documento": "1234567890",
      "nombre": "Juan",
      "apellido": "Pérez",
      ...
    }
  ]
}
```

### POST /usuarios/upload-photo
Subir foto de perfil.

**Content-Type:** `multipart/form-data`

**Form Data:**
- `foto`: File (PNG/JPG, max 2MB)

---

## Endpoints de Categorías

### GET /categorias
Listar todas las categorías.

**Permisos:** Todos los usuarios autenticados

### GET /categorias/:id
Obtener una categoría por ID.

### POST /categorias
Crear una nueva categoría.

**Permisos:** Solo Director

**Request Body:**
```json
{
  "nombre": "Electrónica",
  "detalle": "Dispositivos y equipos electrónicos"
}
```

### PUT /categorias/:id
Actualizar una categoría.

**Permisos:** Solo Director

### DELETE /categorias/:id
Eliminar una categoría.

**Permisos:** Solo Director

**Nota:** No se puede eliminar si tiene artículos asociados.

---

## Endpoints de Artículos

### GET /articulos
Listar todos los artículos.

**Permisos:** Todos los usuarios autenticados

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "nombre": "Laptop Dell",
      "detalles": "Laptop Dell Inspiron 15",
      "valor": 2500000,
      "stock": 10,
      "ubicacion": "Bodega A - Estante 3",
      "categoria_id": 5,
      "categoria_nombre": "Equipos de Cómputo",
      "estado": "Activo",
      "foto": "laptop.jpg",
      "created_at": "2024-01-01T00:00:00.000Z",
      "created_by": 1,
      "creador_nombre": "Director",
      "creador_apellido": "Sistema"
    }
  ]
}
```

### GET /articulos/:id
Obtener un artículo por ID.

### POST /articulos
Crear un nuevo artículo.

**Permisos:** Todos los usuarios autenticados

**Request Body:**
```json
{
  "nombre": "Laptop Dell",
  "detalles": "Laptop Dell Inspiron 15",
  "valor": 2500000,
  "stock": 10,
  "ubicacion": "Bodega A - Estante 3",
  "categoria_id": 5,
  "estado": "Activo",
  "foto": "filename.jpg"
}
```

**Estados válidos:**
- Activo
- Inactivo
- Dado De Baja
- Sin Asignar
- Asignado
- Mantenimiento

### PUT /articulos/:id
Actualizar un artículo.

**Permisos:** Solo Director

### DELETE /articulos/:id
Eliminar un artículo.

**Permisos:** Solo Director

### GET /articulos/:id/historial
Obtener historial de cambios de un artículo.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "articulo_id": 1,
      "accion": "Modificado",
      "campo_modificado": "estado",
      "valor_anterior": "Activo",
      "valor_nuevo": "Mantenimiento",
      "usuario_id": 1,
      "nombre": "Director",
      "apellido": "Sistema",
      "fecha": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

### GET /articulos/dashboard/stats
Obtener estadísticas para el dashboard.

**Response:**
```json
{
  "success": true,
  "data": {
    "estadisticas": {
      "total_articulos": 100,
      "activos": 80,
      "inactivos": 10,
      "mantenimiento": 5,
      "asignados": 50,
      "valor_total_inventario": 50000000
    },
    "articulosPorCategoria": [
      {
        "categoria": "Electrónica",
        "cantidad": 30
      }
    ],
    "articulosPorEstado": [
      {
        "estado": "Activo",
        "cantidad": 80
      }
    ]
  }
}
```

### POST /articulos/upload-photo
Subir foto de artículo.

**Content-Type:** `multipart/form-data`

**Form Data:**
- `foto`: File (PNG/JPG, max 2MB)

---

## Códigos de Estado HTTP

- `200 OK`: Solicitud exitosa
- `201 Created`: Recurso creado exitosamente
- `400 Bad Request`: Datos inválidos
- `401 Unauthorized`: No autenticado
- `403 Forbidden`: Sin permisos
- `404 Not Found`: Recurso no encontrado
- `409 Conflict`: Conflicto (ej: duplicado)
- `500 Internal Server Error`: Error del servidor

## Formato de Errores

```json
{
  "success": false,
  "message": "Descripción del error",
  "errors": {}
}
```

## Rate Limiting

- Ventana: 15 minutos
- Máximo de solicitudes: 100 por IP
- Header de respuesta: `X-RateLimit-Remaining`

## Notas de Seguridad

1. Todos los passwords deben tener mínimo 8 caracteres
2. Los tokens JWT expiran en 24 horas
3. Las imágenes tienen un tamaño máximo de 2MB
4. Solo se aceptan formatos PNG y JPG para imágenes
