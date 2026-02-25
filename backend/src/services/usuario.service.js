import bcrypt from 'bcrypt';
import { UsuarioRepository } from '../repositories/usuario.repository.js';

export class UsuarioService {
  constructor() {
    this.usuarioRepository = new UsuarioRepository();
  }

  async getAllAuxiliares() {
    return await this.usuarioRepository.findAll();
  }

  async getAuxiliarById(id) {
    const usuario = await this.usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Auxiliar no encontrado');
    }
    return usuario;
  }

  async createAuxiliar(userData, createdBy) {
    // Verificar duplicados
    const emailExiste = await this.usuarioRepository.findByEmail(userData.correo_electronico);
    if (emailExiste) {
      throw new Error('El correo electrónico ya está registrado');
    }

    const documentoExiste = await this.usuarioRepository.findByDocumento(userData.numero_documento);
    if (documentoExiste) {
      throw new Error('El número de documento ya está registrado');
    }

    // Hashear contraseña
    const password_hash = await bcrypt.hash(userData.password, 10);

    const nuevoUsuario = {
      ...userData,
      password_hash,
      rol_id: 2,
      created_by: createdBy
    };

    delete nuevoUsuario.password;

    return await this.usuarioRepository.create(nuevoUsuario);
  }

  async updateAuxiliar(id, userData) {
    const usuario = await this.usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Auxiliar no encontrado');
    }

    // Si se actualiza el correo, verificar que no exista
    if (userData.correo_electronico && userData.correo_electronico !== usuario.correo_electronico) {
      const emailExiste = await this.usuarioRepository.findByEmail(userData.correo_electronico);
      if (emailExiste) {
        throw new Error('El correo electrónico ya está registrado');
      }
    }

    // Si se actualiza el documento, verificar que no exista
    if (userData.numero_documento && userData.numero_documento !== usuario.numero_documento) {
      const documentoExiste = await this.usuarioRepository.findByDocumento(userData.numero_documento);
      if (documentoExiste) {
        throw new Error('El número de documento ya está registrado');
      }
    }

    // Si se actualiza la contraseña, hashearla
    if (userData.password) {
      userData.password_hash = await bcrypt.hash(userData.password, 10);
      delete userData.password;
    }

    return await this.usuarioRepository.update(id, userData);
  }

  async deleteAuxiliar(id) {
    const usuario = await this.usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Auxiliar no encontrado');
    }

    if (usuario.rol_id === 1) {
      throw new Error('No se puede eliminar al Director del sistema');
    }

    return await this.usuarioRepository.delete(id);
  }

  async toggleActiveStatus(id, activo) {
    const usuario = await this.usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Auxiliar no encontrado');
    }

    if (usuario.rol_id === 1) {
      throw new Error('No se puede desactivar al Director del sistema');
    }

    return await this.usuarioRepository.toggleActive(id, activo);
  }

  async getAuxiliarDetails(id) {
    const usuario = await this.usuarioRepository.findById(id);
    if (!usuario) {
      throw new Error('Auxiliar no encontrado');
    }

    const articulos = await this.usuarioRepository.getArticulosCreados(id);

    return {
      ...usuario,
      articulos_creados: articulos
    };
  }

  async createBulk(usuariosData, createdBy) {
    const resultados = {
      exitosos: [],
      fallidos: []
    };

    for (const userData of usuariosData) {
      try {
        const usuarioId = await this.createAuxiliar(userData, createdBy);
        resultados.exitosos.push({ ...userData, id: usuarioId });
      } catch (error) {
        resultados.fallidos.push({ 
          ...userData, 
          error: error.message 
        });
      }
    }

    return resultados;
  }
}
