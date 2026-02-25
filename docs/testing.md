# Guía de Testing

## Estrategia de Testing

El sistema implementa una estrategia de testing completa que cubre todos los niveles de la pirámide de testing.

## 1. Pruebas Unitarias

### Backend (Jest)

**Configuración:**
```javascript
// backend/jest.config.js
export default {
  testEnvironment: 'node',
  coverageDirectory: 'coverage',
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/app.js'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  }
};
```

**Ejemplo de test:**
```javascript
// backend/tests/services/auth.service.test.js
import { AuthService } from '../../src/services/auth.service.js';

describe('AuthService', () => {
  let authService;

  beforeEach(() => {
    authService = new AuthService();
  });

  describe('login', () => {
    it('debe retornar token y usuario cuando las credenciales son válidas', async () => {
      const result = await authService.login('director@inventario.com', 'Admin123!');
      expect(result).toHaveProperty('token');
      expect(result).toHaveProperty('usuario');
    });

    it('debe lanzar error cuando las credenciales son inválidas', async () => {
      await expect(
        authService.login('wrong@email.com', 'wrongpass')
      ).rejects.toThrow('Credenciales inválidas');
    });
  });
});
```

**Ejecutar:**
```bash
cd backend
npm test
npm run test:watch
npm test -- --coverage
```

### Frontend (Vitest + React Testing Library)

**Configuración:**
```typescript
// frontend/vitest.config.ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.ts'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/tests/']
    }
  }
});
```

**Ejemplo de test:**
```typescript
// frontend/src/tests/components/Login.test.tsx
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Login from '../../pages/Login';

describe('Login Component', () => {
  it('debe renderizar el formulario de login', () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );
    
    expect(screen.getByLabelText(/correo electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/contraseña/i)).toBeInTheDocument();
  });

  it('debe mostrar error cuando las credenciales son inválidas', async () => {
    render(
      <BrowserRouter>
        <Login />
      </BrowserRouter>
    );

    fireEvent.change(screen.getByLabelText(/correo/i), {
      target: { value: 'wrong@email.com' }
    });
    fireEvent.change(screen.getByLabelText(/contraseña/i), {
      target: { value: 'wrongpass' }
    });
    fireEvent.click(screen.getByRole('button', { name: /iniciar sesión/i }));

    await waitFor(() => {
      expect(screen.getByText(/error/i)).toBeInTheDocument();
    });
  });
});
```

**Ejecutar:**
```bash
cd frontend
npm test
npm run test:ui
```

## 2. Pruebas de Integración

### Backend (Supertest)

**Ejemplo:**
```javascript
// backend/tests/integration/auth.integration.test.js
import request from 'supertest';
import app from '../../src/app.js';

describe('Auth Integration Tests', () => {
  describe('POST /api/auth/login', () => {
    it('debe retornar 200 y token con credenciales válidas', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          correo_electronico: 'director@inventario.com',
          password: 'Admin123!'
        });

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('token');
    });

    it('debe retornar 401 con credenciales inválidas', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          correo_electronico: 'wrong@email.com',
          password: 'wrongpass'
        });

      expect(response.status).toBe(401);
      expect(response.body.success).toBe(false);
    });
  });
});
```

**Ejecutar:**
```bash
npm run test:integration
```

## 3. Pruebas End-to-End (E2E)

### Playwright

**Configuración:**
```typescript
// frontend/playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  use: {
    baseURL: 'http://localhost:5173',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npm run dev',
    port: 5173,
  },
});
```

**Ejemplo:**
```typescript
// frontend/tests/e2e/login.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Login Flow', () => {
  test('debe permitir login con credenciales válidas', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('input[type="email"]', 'director@inventario.com');
    await page.fill('input[type="password"]', 'Admin123!');
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL('/');
    await expect(page.locator('text=Dashboard')).toBeVisible();
  });

  test('debe mostrar error con credenciales inválidas', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('input[type="email"]', 'wrong@email.com');
    await page.fill('input[type="password"]', 'wrongpass');
    await page.click('button[type="submit"]');
    
    await expect(page.locator('text=/error/i')).toBeVisible();
  });
});
```

**Ejecutar:**
```bash
npm run test:e2e
npx playwright test --ui
```

## 4. Pruebas de Rendimiento

### k6 (Load Testing)

**Instalación:**
```bash
# Windows (Chocolatey)
choco install k6

# macOS
brew install k6

# Linux
sudo apt-key adv --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
echo "deb https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
sudo apt-get update
sudo apt-get install k6
```

**Script de prueba:**
```javascript
// tests/performance/load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up
    { duration: '1m', target: 50 },   // Stay at 50 users
    { duration: '30s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% de requests < 500ms
    http_req_failed: ['rate<0.01'],   // Error rate < 1%
  },
};

export default function () {
  // Login
  const loginRes = http.post('http://localhost:3000/api/auth/login', {
    correo_electronico: 'director@inventario.com',
    password: 'Admin123!',
  });

  check(loginRes, {
    'login successful': (r) => r.status === 200,
    'token received': (r) => r.json('data.token') !== '',
  });

  const token = loginRes.json('data.token');

  // Get articulos
  const articulosRes = http.get('http://localhost:3000/api/articulos', {
    headers: { Authorization: `Bearer ${token}` },
  });

  check(articulosRes, {
    'articulos retrieved': (r) => r.status === 200,
  });

  sleep(1);
}
```

**Ejecutar:**
```bash
k6 run tests/performance/load-test.js
```

**Métricas esperadas:**
- TPS (Transacciones por segundo): > 100
- Tiempo promedio de respuesta: < 200ms
- P95: < 500ms
- Error rate: < 1%

## 5. Pruebas de Seguridad

### Checklist OWASP Top 10

**SQL Injection:**
```javascript
// Test manual
POST /api/auth/login
{
  "correo_electronico": "admin' OR '1'='1",
  "password": "anything"
}
// Debe fallar - consultas preparadas previenen esto
```

**XSS:**
```javascript
// Test manual
POST /api/articulos
{
  "nombre": "<script>alert('XSS')</script>",
  ...
}
// Debe sanitizarse en frontend y backend
```

**Rate Limiting:**
```bash
# Hacer 101 requests en 1 minuto
for i in {1..101}; do
  curl http://localhost:3000/api/articulos
done
# Request 101 debe retornar 429 Too Many Requests
```

## 6. Pruebas de Compatibilidad

### Navegadores
- Chrome (últimas 2 versiones)
- Firefox (últimas 2 versiones)
- Edge (últimas 2 versiones)
- Safari (últimas 2 versiones)

### Dispositivos
- Desktop: 1920x1080, 1366x768
- Tablet: 768x1024
- Mobile: 375x667, 414x896

### Herramientas
- BrowserStack
- Chrome DevTools Device Mode
- Responsive Design Mode (Firefox)

## 7. Pruebas de Usabilidad

### Checklist
- [ ] Mensajes de error claros
- [ ] Feedback visual en acciones
- [ ] Navegación intuitiva
- [ ] Tiempos de carga aceptables
- [ ] Accesibilidad básica (contraste, navegación por teclado)

## 8. Pruebas de Regresión

**Automatización con CI/CD:**
```yaml
# .github/workflows/test.yml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd backend && npm ci
          cd ../frontend && npm ci
      
      - name: Run backend tests
        run: cd backend && npm test
      
      - name: Run frontend tests
        run: cd frontend && npm test
      
      - name: Run E2E tests
        run: cd frontend && npm run test:e2e
```

## 9. Pruebas de Base de Datos

### Integridad Referencial
```sql
-- Test: No se puede eliminar categoría con artículos
INSERT INTO categorias (nombre, detalle) VALUES ('Test', 'Test');
INSERT INTO articulos (nombre, categoria_id, ...) VALUES ('Test', LAST_INSERT_ID(), ...);
DELETE FROM categorias WHERE nombre = 'Test';
-- Debe fallar por FOREIGN KEY constraint
```

### Transacciones
```javascript
// Test: Rollback en caso de error
await pool.query('START TRANSACTION');
try {
  await pool.query('INSERT INTO articulos ...');
  throw new Error('Simulated error');
  await pool.query('COMMIT');
} catch (error) {
  await pool.query('ROLLBACK');
}
// Verificar que no se insertó el artículo
```

## 10. Cobertura de Código

**Objetivo:** Mínimo 80% de cobertura

**Generar reporte:**
```bash
# Backend
cd backend
npm test -- --coverage

# Frontend
cd frontend
npm test -- --coverage
```

**Ver reporte HTML:**
```bash
# Backend
open backend/coverage/index.html

# Frontend
open frontend/coverage/index.html
```

## Mejores Prácticas

1. **Escribir tests antes de código (TDD)** cuando sea posible
2. **Tests independientes**: No deben depender del orden de ejecución
3. **Datos de prueba**: Usar fixtures o factories
4. **Limpiar después**: Restaurar estado inicial
5. **Tests descriptivos**: Nombres claros de lo que prueban
6. **Evitar lógica compleja** en los tests
7. **Mock externo**: APIs, servicios externos
8. **CI/CD**: Ejecutar tests automáticamente

## Comandos Rápidos

```bash
# Backend
npm test                    # Todos los tests
npm run test:watch         # Watch mode
npm run test:integration   # Solo integración
npm test -- --coverage     # Con cobertura

# Frontend
npm test                   # Todos los tests
npm run test:ui           # UI interactiva
npm run test:e2e          # E2E con Playwright

# Performance
k6 run tests/performance/load-test.js
```
