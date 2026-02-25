# Guía de Despliegue

## Requisitos Previos

### Servidor
- Ubuntu 20.04 LTS o superior
- Mínimo 2GB RAM
- 20GB espacio en disco
- Acceso root o sudo

### Software
- Docker 20.10+
- Docker Compose 2.0+
- Git
- Nginx (para proxy reverso)
- Certbot (para SSL)

## 1. Preparación del Servidor

### Actualizar sistema
```bash
sudo apt update
sudo apt upgrade -y
```

### Instalar Docker
```bash
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER
```

### Instalar Docker Compose
```bash
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

### Instalar Nginx
```bash
sudo apt install nginx -y
sudo systemctl enable nginx
sudo systemctl start nginx
```

## 2. Clonar Repositorio

```bash
cd /var/www
sudo git clone <repository-url> inventario
cd inventario
sudo chown -R $USER:$USER .
```

## 3. Configuración de Variables de Entorno

### Crear archivo .env
```bash
cp .env.example .env
nano .env
```

### Configurar variables de producción
```env
# Database
DB_HOST=mysql
DB_USER=inventario_user
DB_PASSWORD=STRONG_PASSWORD_HERE
DB_NAME=inventario_db
DB_PORT=3306

# JWT
JWT_SECRET=GENERATE_STRONG_SECRET_HERE
JWT_EXPIRES_IN=24h

# Server
PORT=3000
NODE_ENV=production

# Frontend
FRONTEND_URL=https://tudominio.com
```

### Generar JWT Secret seguro
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

## 4. Configurar Base de Datos

### Editar credenciales en docker-compose.yml
```yaml
services:
  mysql:
    environment:
      MYSQL_ROOT_PASSWORD: ${DB_PASSWORD}
      MYSQL_DATABASE: ${DB_NAME}
      MYSQL_USER: ${DB_USER}
      MYSQL_PASSWORD: ${DB_PASSWORD}
```

### Actualizar hash de contraseña del Director
```bash
# Generar hash bcrypt
node -e "const bcrypt = require('bcrypt'); bcrypt.hash('TU_PASSWORD_AQUI', 10, (err, hash) => console.log(hash));"
```

Actualizar en `database/seeders/001_default_users.sql`:
```sql
password_hash = '$2b$10$HASH_GENERADO_AQUI'
```

## 5. Construir y Levantar Contenedores

```bash
# Construir imágenes
docker-compose build

# Levantar servicios
docker-compose up -d

# Verificar estado
docker-compose ps

# Ver logs
docker-compose logs -f
```

## 6. Configurar Nginx como Proxy Reverso

### Crear configuración
```bash
sudo nano /etc/nginx/sites-available/inventario
```

```nginx
server {
    listen 80;
    server_name tudominio.com www.tudominio.com;

    client_max_body_size 10M;

    location / {
        proxy_pass http://localhost:80;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Activar sitio
```bash
sudo ln -s /etc/nginx/sites-available/inventario /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

## 7. Configurar SSL con Let's Encrypt

### Instalar Certbot
```bash
sudo apt install certbot python3-certbot-nginx -y
```

### Obtener certificado
```bash
sudo certbot --nginx -d tudominio.com -d www.tudominio.com
```

### Renovación automática
```bash
sudo certbot renew --dry-run
```

El certificado se renovará automáticamente.

## 8. Configurar Firewall

```bash
# Permitir SSH
sudo ufw allow 22/tcp

# Permitir HTTP y HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Activar firewall
sudo ufw enable
```

## 9. Configurar Backups Automáticos

### Script de backup
```bash
sudo nano /usr/local/bin/backup-inventario.sh
```

```bash
#!/bin/bash

BACKUP_DIR="/var/backups/inventario"
DATE=$(date +%Y%m%d_%H%M%S)

# Crear directorio si no existe
mkdir -p $BACKUP_DIR

# Backup de base de datos
docker exec inventario_mysql mysqldump -u root -p$DB_PASSWORD inventario_db > $BACKUP_DIR/db_$DATE.sql

# Backup de uploads
tar -czf $BACKUP_DIR/uploads_$DATE.tar.gz /var/www/inventario/backend/uploads

# Eliminar backups antiguos (más de 7 días)
find $BACKUP_DIR -type f -mtime +7 -delete

echo "Backup completado: $DATE"
```

### Hacer ejecutable
```bash
sudo chmod +x /usr/local/bin/backup-inventario.sh
```

### Programar con cron (diario a las 2 AM)
```bash
sudo crontab -e
```

Agregar:
```
0 2 * * * /usr/local/bin/backup-inventario.sh >> /var/log/backup-inventario.log 2>&1
```

## 10. Monitoreo y Logs

### Ver logs de contenedores
```bash
# Todos los servicios
docker-compose logs -f

# Servicio específico
docker-compose logs -f backend
docker-compose logs -f mysql
```

### Logs de Nginx
```bash
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Monitoreo de recursos
```bash
# CPU y memoria de contenedores
docker stats

# Espacio en disco
df -h

# Uso de MySQL
docker exec inventario_mysql mysql -u root -p$DB_PASSWORD -e "SHOW PROCESSLIST;"
```

## 11. Actualización del Sistema

### Proceso de actualización
```bash
cd /var/www/inventario

# Backup antes de actualizar
/usr/local/bin/backup-inventario.sh

# Obtener últimos cambios
git pull origin main

# Reconstruir contenedores
docker-compose down
docker-compose build
docker-compose up -d

# Verificar estado
docker-compose ps
docker-compose logs -f
```

## 12. Rollback en Caso de Error

### Restaurar versión anterior
```bash
# Ver commits
git log --oneline

# Volver a commit anterior
git checkout <commit-hash>

# Reconstruir
docker-compose down
docker-compose build
docker-compose up -d
```

### Restaurar base de datos
```bash
# Listar backups
ls -lh /var/backups/inventario/

# Restaurar
docker exec -i inventario_mysql mysql -u root -p$DB_PASSWORD inventario_db < /var/backups/inventario/db_YYYYMMDD_HHMMSS.sql
```

## 13. Optimizaciones de Producción

### MySQL
```sql
-- Conectar a MySQL
docker exec -it inventario_mysql mysql -u root -p

-- Optimizar tablas
USE inventario_db;
OPTIMIZE TABLE usuarios, articulos, categorias;

-- Analizar queries lentas
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;
```

### Nginx Caching
```nginx
# Agregar a configuración de Nginx
location ~* \.(jpg|jpeg|png|gif|ico|css|js)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## 14. Seguridad Adicional

### Fail2ban para protección contra ataques
```bash
sudo apt install fail2ban -y

# Configurar
sudo nano /etc/fail2ban/jail.local
```

```ini
[nginx-http-auth]
enabled = true

[nginx-noscript]
enabled = true

[nginx-badbots]
enabled = true
```

```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### Actualizar contraseñas regularmente
```bash
# Cambiar password de MySQL root
docker exec -it inventario_mysql mysql -u root -p
ALTER USER 'root'@'localhost' IDENTIFIED BY 'NEW_PASSWORD';
```

## 15. Checklist de Producción

- [ ] Variables de entorno configuradas
- [ ] Contraseñas fuertes generadas
- [ ] SSL/HTTPS configurado
- [ ] Firewall activado
- [ ] Backups automáticos configurados
- [ ] Monitoreo activo
- [ ] Logs configurados
- [ ] Rate limiting activado
- [ ] CORS configurado correctamente
- [ ] Documentación actualizada
- [ ] Plan de rollback documentado
- [ ] Contactos de emergencia definidos

## 16. Comandos Útiles

```bash
# Reiniciar servicios
docker-compose restart

# Ver uso de recursos
docker stats

# Limpiar contenedores antiguos
docker system prune -a

# Backup manual
/usr/local/bin/backup-inventario.sh

# Ver logs en tiempo real
docker-compose logs -f --tail=100

# Acceder a contenedor
docker exec -it inventario_backend sh

# Verificar salud de servicios
docker-compose ps
curl http://localhost:3000/api/health
```

## 17. Troubleshooting

### Contenedor no inicia
```bash
docker-compose logs <servicio>
docker inspect <container-id>
```

### Base de datos no conecta
```bash
docker exec -it inventario_mysql mysql -u root -p
SHOW DATABASES;
```

### Puerto ocupado
```bash
sudo lsof -i :3000
sudo kill -9 <PID>
```

### Espacio en disco lleno
```bash
# Limpiar logs de Docker
sudo sh -c "truncate -s 0 /var/lib/docker/containers/*/*-json.log"

# Limpiar imágenes no usadas
docker image prune -a
```

## Soporte

Para problemas o dudas:
- Revisar logs: `docker-compose logs -f`
- Verificar documentación: `/docs`
- Contactar al equipo de desarrollo
