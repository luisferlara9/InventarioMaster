import { AuthService } from '../services/auth.service.js';

const authService = new AuthService();

export const login = async (req, res, next) => {
  try {
    const { correo_electronico, password } = req.body;

    if (!correo_electronico || !password) {
      return res.status(400).json({
        success: false,
        message: 'Correo electrónico y contraseña son requeridos'
      });
    }

    const resultado = await authService.login(correo_electronico, password);

    res.json({
      success: true,
      message: 'Login exitoso',
      data: resultado
    });
  } catch (error) {
    next(error);
  }
};

export const register = async (req, res, next) => {
  try {
    const usuarioId = await authService.register(req.body);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: { id: usuarioId }
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const usuarioId = req.user.id;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Contraseña actual y nueva contraseña son requeridas'
      });
    }

    await authService.changePassword(usuarioId, oldPassword, newPassword);

    res.json({
      success: true,
      message: 'Contraseña actualizada exitosamente'
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res) => {
  res.json({
    success: true,
    data: req.user
  });
};
