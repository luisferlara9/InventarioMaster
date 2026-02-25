import pool from '../config/database.js';

export class UsuarioRepository {
  async findAll() {
    const [rows] = await pool.query(
      'SELECT id, tipo_documento, numero_documento, nombre, apellido, genero, fecha_nacimiento, ciudad, direccion, correo_electronico, foto_perfil, rol_id, activo, created_at FROM usuarios WHERE rol_id = 2'
    );
    return rows;
  }

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT id, tipo_documento, numero_documento, nombre, apellido, genero, fecha_nacimiento, ciudad, direccion, correo_electronico, foto_perfil, rol_id, activo, created_at FROM usuarios WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  async findByEmail(email) {
    const [rows] = await pool.query(
      'SELECT * FROM usuarios WHERE correo_electronico = ?',
      [email]
    );
    return rows[0];
  }

  async findByDocumento(numero_documento) {
    const [rows] = await pool.query(
      'SELECT * FROM usuarios WHERE numero_documento = ?',
      [numero_documento]
    );
    return rows[0];
  }

  async create(userData) {
    const [result] = await pool.query(
      `INSERT INTO usuarios (tipo_documento, numero_documento, nombre, apellido, genero, 
       fecha_nacimiento, ciudad, direccion, correo_electronico, password_hash, foto_perfil, 
       rol_id, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userData.tipo_documento,
        userData.numero_documento,
        userData.nombre,
        userData.apellido,
        userData.genero,
        userData.fecha_nacimiento,
        userData.ciudad,
        userData.direccion,
        userData.correo_electronico,
        userData.password_hash,
        userData.foto_perfil,
        userData.rol_id || 2,
        userData.created_by
      ]
    );
    return result.insertId;
  }

  async update(id, userData) {
    const fields = [];
    const values = [];

    Object.keys(userData).forEach(key => {
      if (userData[key] !== undefined && key !== 'id') {
        fields.push(`${key} = ?`);
        values.push(userData[key]);
      }
    });

    values.push(id);

    const [result] = await pool.query(
      `UPDATE usuarios SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows;
  }

  async delete(id) {
    const [result] = await pool.query('DELETE FROM usuarios WHERE id = ?', [id]);
    return result.affectedRows;
  }

  async toggleActive(id, activo) {
    const [result] = await pool.query(
      'UPDATE usuarios SET activo = ? WHERE id = ?',
      [activo, id]
    );
    return result.affectedRows;
  }

  async getArticulosCreados(usuarioId) {
    const [rows] = await pool.query(
      `SELECT a.*, c.nombre as categoria_nombre 
       FROM articulos a 
       LEFT JOIN categorias c ON a.categoria_id = c.id 
       WHERE a.created_by = ?`,
      [usuarioId]
    );
    return rows;
  }
}
