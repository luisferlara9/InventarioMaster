import { UsuarioService } from '../services/usuario.service.js';

const usuarioService = new UsuarioService();

export const getAllAuxiliares = async (req, res, next) => {
  try {
    const auxiliares = await usuarioService.getAllAuxiliares();
    res.json({
      success: true,
      data: auxiliares
    });
  } catch (error) {
    next(error);
  }
};

export const getAuxiliarById = async (req, res, next) => {
  try {
    const auxiliar = await usuarioService.getAuxiliarById(req.params.id);
    res.json({
      success: true,
      data: auxiliar
    });
  } catch (error) {
    next(error);
  }
};

export const createAuxiliar = async (req, res, next) => {
  try {
    const usuarioId = await usuarioService.createAuxiliar(req.body, req.user.id);
    res.status(201).json({
      success: true,
      message: 'Auxiliar creado exitosamente',
      data: { id: usuarioId }
    });
  } catch (error) {
    next(error);
  }
};

export const updateAuxiliar = async (req, res, next) => {
  try {
    await usuarioService.updateAuxiliar(req.params.id, req.body);
    res.json({
      success: true,
      message: 'Auxiliar actualizado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

export const deleteAuxiliar = async (req, res, next) => {
  try {
    await usuarioService.deleteAuxiliar(req.params.id);
    res.json({
      success: true,
      message: 'Auxiliar eliminado exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

export const toggleActiveStatus = async (req, res, next) => {
  try {
    const { activo } = req.body;
    await usuarioService.toggleActiveStatus(req.params.id, activo);
    res.json({
      success: true,
      message: `Auxiliar ${activo ? 'activado' : 'desactivado'} exitosamente`
    });
  } catch (error) {
    next(error);
  }
};

export const getAuxiliarDetails = async (req, res, next) => {
  try {
    const detalles = await usuarioService.getAuxiliarDetails(req.params.id);
    res.json({
      success: true,
      data: detalles
    });
  } catch (error) {
    next(error);
  }
};

export const createBulk = async (req, res, next) => {
  try {
    const { usuarios } = req.body;
    const resultados = await usuarioService.createBulk(usuarios, req.user.id);
    res.json({
      success: true,
      message: 'Carga masiva completada',
      data: resultados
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
