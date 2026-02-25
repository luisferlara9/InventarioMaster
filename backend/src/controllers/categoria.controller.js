import { CategoriaService } from '../services/categoria.service.js';

const categoriaService = new CategoriaService();

export const getAllCategorias = async (req, res, next) => {
  try {
    const categorias = await categoriaService.getAllCategorias();
    res.json({
      success: true,
      data: categorias
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoriaById = async (req, res, next) => {
  try {
    const categoria = await categoriaService.getCategoriaById(req.params.id);
    res.json({
      success: true,
      data: categoria
    });
  } catch (error) {
    next(error);
  }
};

export const createCategoria = async (req, res, next) => {
  try {
    const categoriaId = await categoriaService.createCategoria(req.body, req.user.id);
    res.status(201).json({
      success: true,
      message: 'Categoría creada exitosamente',
      data: { id: categoriaId }
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoria = async (req, res, next) => {
  try {
    await categoriaService.updateCategoria(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Categoría actualizada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategoria = async (req, res, next) => {
  try {
    await categoriaService.deleteCategoria(req.params.id);
    res.json({
      success: true,
      message: 'Categoría eliminada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};
