import express from 'express';
import {
  getAllAuxiliares,
  getAuxiliarById,
  createAuxiliar,
  updateAuxiliar,
  deleteAuxiliar,
  toggleActiveStatus,
  getAuxiliarDetails,
  createBulk,
  uploadPhoto
} from '../controllers/usuario.controller.js';
import { authenticateToken, authorizeRoles } from '../middlewares/auth.middleware.js';
import { upload } from '../middlewares/upload.middleware.js';

const router = express.Router();

// Todas las rutas requieren autenticación
router.use(authenticateToken);

// Solo el Director puede gestionar auxiliares
router.get('/', authorizeRoles(1), getAllAuxiliares);
router.get('/:id', authorizeRoles(1), getAuxiliarById);
router.post('/', authorizeRoles(1), createAuxiliar);
router.put('/:id', authorizeRoles(1), updateAuxiliar);
router.delete('/:id', authorizeRoles(1), deleteAuxiliar);
router.patch('/:id/toggle-active', authorizeRoles(1), toggleActiveStatus);
router.get('/:id/details', authorizeRoles(1), getAuxiliarDetails);
router.post('/bulk', authorizeRoles(1), createBulk);
router.post('/upload-photo', upload.single('foto'), uploadPhoto);

export default router;
