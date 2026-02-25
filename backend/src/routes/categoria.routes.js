import express from 'express';
import {
  getAllCategorias,
  getCategoriaById,
  createCategoria,
  updateCategoria,
  deleteCategoria
} from '../controllers/categoria.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Todos pueden ver categorías
router.get('/', getAllCategorias);
router.get('/:id', getCategoriaById);

// Solo el Director puede crear, actualizar y eliminar
router.post('/', authorizeRoles(1), createCategoria);
router.put('/:id', authorizeRoles(1), updateCategoria);
router.delete('/:id', authorizeRoles(1), deleteCategoria);

export default router;
