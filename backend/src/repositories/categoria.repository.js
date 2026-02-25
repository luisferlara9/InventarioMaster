import pool from '../config/database.js';

export class CategoriaRepository {
  async findAll() {
    const [rows] = await pool.query(
      'SELECT * FROM categorias ORDER BY nombre ASC'
    );
    return rows;
  }

  async findById(id) {
    const [rows] = await pool.query(
      'SELECT * FROM categorias WHERE id = ?',
      [id]
    );
    return rows[0];
  }

  async findByNombre(nombre) {
    const [rows] = await pool.query(
      'SELECT * FROM categorias WHERE nombre = ?',
      [nombre]
    );
    return rows[0];
  }

  async create(categoriaData) {
    const [result] = await pool.query(
      'INSERT INTO categorias (nombre, detalle, created_by) VALUES (?, ?, ?)',
      [categoriaData.nombre, categoriaData.detalle, categoriaData.created_by]
    );
    return result.insertId;
  }

  async update(id, categoriaData) {
    const [result] = await pool.query(
      'UPDATE categorias SET nombre = ?, detalle = ? WHERE id = ?',
      [categoriaData.nombre, categoriaData.detalle, id]
    );
    return result.affectedRows;
  }

  async delete(id) {
    const [result] = await pool.query('DELETE FROM categorias WHERE id = ?', [id]);
    return result.affectedRows;
  }

  async countArticulos(categoriaId) {
    const [rows] = await pool.query(
      'SELECT COUNT(*) as total FROM articulos WHERE categoria_id = ?',
      [categoriaId]
    );
    return rows[0].total;
  }
}
