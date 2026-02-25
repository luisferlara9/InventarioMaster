import express from 'express';
import {
  getAllArticulos,
  getArticuloById,
  createArticulo,
  updateArticulo,
  deleteArticulo,
  getArticuloHistorial,
  getDashboardStats,
  uploadPhoto
} from '../controllers/articulo.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Estadísticas del dashboard
router.get('/dashboard/stats', getDashboardStats);

// Todos pueden ver artículos
router.get('/', getAllArticulos);
router.get('/:id', getArticuloById);
router.get('/:id/historial', getArticuloHistorial);

// Todos pueden crear artículos
router.post('/', createArticulo);
router.post('/upload-photo', upload.single('foto'), uploadPhoto);

// Solo el Director puede actualizar y eliminar
router.put('/:id', authorizeRoles(1), updateArticulo);
router.delete('/:id', authorizeRoles(1), deleteArticulo);

export default router;
