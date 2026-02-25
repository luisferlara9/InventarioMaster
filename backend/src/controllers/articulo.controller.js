import { ArticuloService } from '../services/articulo.service.js';

const articuloService = new ArticuloService();

export const getAllArticulos = async (req, res, next) => {
  try {
    const articulos = await articuloService.getAllArticulos();
    res.json({
      success: true,
      data: articulos
    });
  } catch (error) {
    next(error);
  }
};

export const getArticuloById = async (req, res, next) => {
  try {
    const articulo = await articuloService.getArticuloById(req.params.id);
    res.json({
      success: true,
      data: articulo
    });
  } catch (error) {
    next(error);
  }
};

export const createArticulo = async (req, res, next) => {
  try {
    const articuloId = await articuloService.createArticulo(req.body, req.user.id);
    res.status(201).json({
      success: true,
      message: 'Artículo creado exitosamente',
      data: { id: articuloId }
    });
  } catch (error) {
    next(error);
  }
};

export const updateArticulo = async (req, res, next) => {
  try {
    await articuloService.updateArticulo(req.params.id, req.body, req.user.id, req.user.rol_id);
    res.json({
      success: true,
      message: 'Artículo actualizado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteArticulo = async (req, res, next) => {
  try {
    await articuloService.deleteArticulo(req.params.id, req.user.id, req.user.rol_id);
    res.json({
      success: true,
      message: 'Artículo eliminado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

export const getArticuloHistorial = async (req, res, next) => {
  try {
    const historial = await articuloService.getArticuloHistorial(req.params.id);
    res.json({
      success: true,
      data: historial
    });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    const stats = await articuloService.getDashboardStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    next(error);
  }
};

export const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No se ha proporcionado ninguna imagen'
      });
    }

    res.json({
      success: true,
      message: 'Imagen subida exitosamente',
      data: { filename: req.file.filename }
    });
  } catch (error) {
    next(error);
  }
};
