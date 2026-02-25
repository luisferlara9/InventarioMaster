import pool from '../config/database.js';

export class ArticuloRepository {
  async findAll() {
    const [rows] = await pool.query(
      `SELECT a.*, c.nombre as categoria_nombre, 
       u.nombre as creador_nombre, u.apellido as creador_apellido
       FROM articulos a
       LEFT JOIN categorias c ON a.categoria_id = c.id
       LEFT JOIN usuarios u ON a.created_by = u.id
       ORDER BY a.created_at DESC`
    );
    return rows;
  }

  async findById(id) {
    const [rows] = await pool.query(
      `SELECT a.*, c.nombre as categoria_nombre,
       u.nombre as creador_nombre, u.apellido as creador_apellido
       FROM articulos a
       LEFT JOIN categorias c ON a.categoria_id = c.id
       LEFT JOIN usuarios u ON a.created_by = u.id
       WHERE a.id = ?`,
      [id]
    );
    return rows[0];
  }

  async create(articuloData) {
    // Si no se proporciona código de barras, generar uno automáticamente
    if (!articuloData.codigo_barras) {
      articuloData.codigo_barras = await this.generarCodigoBarras();
    }

    const [result] = await pool.query(
      `INSERT INTO articulos (codigo_barras, nombre, detalles, valor, stock, ubicacion, 
       categoria_id, estado, foto, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        articuloData.codigo_barras,
        articuloData.nombre,
        articuloData.detalles,
        articuloData.valor,
        articuloData.stock,
        articuloData.ubicacion,
        articuloData.categoria_id,
        articuloData.estado || 'Activo',
        articuloData.foto,
        articuloData.created_by
      ]
    );
    
    // Registrar en historial
    await this.registrarHistorial(result.insertId, 'Creado', null, null, null, articuloData.created_by);
    
    return result.insertId;
  }

  async generarCodigoBarras() {
    // Generar código único basado en timestamp y número aleatorio
    const timestamp = Date.now().toString().slice(-8);
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    const codigoBarras = `ART${timestamp}${random}`;
    
    // Verificar que no exista
    const [rows] = await pool.query(
      'SELECT id FROM articulos WHERE codigo_barras = ?',
      [codigoBarras]
    );
    
    if (rows.length > 0) {
      // Si existe, generar otro recursivamente
      return await this.generarCodigoBarras();
    }
    
    return codigoBarras;
  }

  async findByCodigoBarras(codigoBarras) {
    const [rows] = await pool.query(
      `SELECT a.*, c.nombre as categoria_nombre,
       u.nombre as creador_nombre, u.apellido as creador_apellido
       FROM articulos a
       LEFT JOIN categorias c ON a.categoria_id = c.id
       LEFT JOIN usuarios u ON a.created_by = u.id
       WHERE a.codigo_barras = ?`,
      [codigoBarras]
    );
    return rows[0];
  }

  async update(id, articuloData, usuarioId) {
    const articuloAnterior = await this.findById(id);
    
    const fields = [];
    const values = [];

    Object.keys(articuloData).forEach(key => {
      if (articuloData[key] !== undefined && key !== 'id') {
        fields.push(`${key} = ?`);
        values.push(articuloData[key]);
        
        // Registrar cambio en historial
        if (articuloAnterior[key] !== articuloData[key]) {
          this.registrarHistorial(
            id, 
            'Modificado', 
            key, 
            articuloAnterior[key], 
            articuloData[key], 
            usuarioId
          );
        }
      }
    });

    values.push(id);

    const [result] = await pool.query(
      `UPDATE articulos SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows;
  }

  async delete(id, usuarioId) {
    await this.registrarHistorial(id, 'Eliminado', null, null, null, usuarioId);
    const [result] = await pool.query('DELETE FROM articulos WHERE id = ?', [id]);
    return result.affectedRows;
  }

  async getHistorial(articuloId) {
    const [rows] = await pool.query(
      `SELECT h.*, u.nombre, u.apellido 
       FROM articulos_historial h
       LEFT JOIN usuarios u ON h.usuario_id = u.id
       WHERE h.articulo_id = ?
       ORDER BY h.fecha DESC`,
      [articuloId]
    );
    return rows;
  }

  async registrarHistorial(articuloId, accion, campo, valorAnterior, valorNuevo, usuarioId) {
    await pool.query(
      `INSERT INTO articulos_historial (articulo_id, accion, campo_modificado, 
       valor_anterior, valor_nuevo, usuario_id) VALUES (?, ?, ?, ?, ?, ?)`,
      [articuloId, accion, campo, valorAnterior, valorNuevo, usuarioId]
    );
  }

  async getEstadisticas() {
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) as total_articulos,
        SUM(CASE WHEN estado = 'Activo' THEN 1 ELSE 0 END) as activos,
        SUM(CASE WHEN estado = 'Inactivo' THEN 1 ELSE 0 END) as inactivos,
        SUM(CASE WHEN estado = 'Mantenimiento' THEN 1 ELSE 0 END) as mantenimiento,
        SUM(CASE WHEN estado = 'Asignado' THEN 1 ELSE 0 END) as asignados,
        SUM(valor * stock) as valor_total_inventario
      FROM articulos
    `);
    return rows[0];
  }

  async getArticulosPorCategoria() {
    const [rows] = await pool.query(`
      SELECT c.nombre as categoria, COUNT(a.id) as cantidad
      FROM categorias c
      LEFT JOIN articulos a ON c.id = a.categoria_id
      GROUP BY c.id, c.nombre
      ORDER BY cantidad DESC
    `);
    return rows;
  }

  async getArticulosPorEstado() {
    const [rows] = await pool.query(`
      SELECT estado, COUNT(*) as cantidad
      FROM articulos
      GROUP BY estado
    `);
    return rows;
  }
}
