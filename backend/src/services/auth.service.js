import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { UsuarioRepository } from '../repositories/usuario.repository.js';
import { jwtConfig } from '../config/jwt.js';

export class AuthService {
  constructor() {
    this.usuarioRepository = new UsuarioRepository();
  }

  async login(correo_electronico, password) {
    const usuario = await this.usuarioRepository.findByEmail(correo_electronico);

    if (!usuario) {
      throw new Error('Credenciales inválidas');
    }

    if (!usuario.activo) {
      throw new Error('Usuario desactivado. Contacte al administrador');
    }

    const passwordValido = await bcrypt.compare(password, usuario.password_hash);

    if (!passwordValido) {
      throw new Error('Credenciales inválidas');
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        correo_electronico: usuario.correo_electronico,
        rol_id: usuario.rol_id,
        nombre: usuario.nombre,
        apellido: usuario.apellido
      },
      jwtConfig.secret,
      { expiresIn: jwtConfig.expiresIn }
    );

    return {
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo_electronico: usuario.correo_electronico,
        rol_id: usuario.rol_id,
        foto_perfil: usuario.foto_perfil
      }
    };
  }

  async register(userData) {
    // Verificar si el correo ya existe
    const usuarioExistente = await this.usuarioRepository.findByEmail(userData.correo_electronico);
    if (usuarioExistente) {
      throw new Error('El correo electrónico ya está registrado');
    }

    // Verificar si el documento ya existe
    const documentoExistente = await this.usuarioRepository.findByDocumento(userData.numero_documento);
    if (documentoExistente) {
      throw new Error('El número de documento ya está registrado');
    }

    // Hashear contraseña
    const password_hash = await bcrypt.hash(userData.password, 10);

    const nuevoUsuario = {
      ...userData,
      password_hash,
      rol_id: userData.rol_id || 2
    };

    const usuarioId = await this.usuarioRepository.create(nuevoUsuario);
    return usuarioId;
  }

  async changePassword(usuarioId, oldPassword, newPassword) {
    const usuario = await this.usuarioRepository.findById(usuarioId);

    if (!usuario) {
      throw new Error('Usuario no encontrado');
    }

    const passwordValido = await bcrypt.compare(oldPassword, usuario.password_hash);

    if (!passwordValido) {
      throw new Error('Contraseña actual incorrecta');
    }

    const password_hash = await bcrypt.hash(newPassword, 10);
    await this.usuarioRepository.update(usuarioId, { password_hash });

    return true;
  }
}
