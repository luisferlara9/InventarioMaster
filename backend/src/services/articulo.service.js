import { ArticuloRepository } from '../repositories/articulo.repository.js';
import { CategoriaRepository } from '../repositories/categoria.repository.js';

export class ArticuloService {
  constructor() {
    this.articuloRepository = new ArticuloRepository();
    this.categoriaRepository = new CategoriaRepository();
  }

  async getAllArticulos() {
    return await this.articuloRepository.findAll();
  }

  async getArticuloById(id) {
    const articulo = await this.articuloRepository.findById(id);
    if (!articulo) {
      throw new Error('Artículo no encontrado');
    }
    return articulo;
  }

  async createArticulo(articuloData, createdBy) {
    // Verificar que la categoría existe
    const categoria = await this.categoriaRepository.findById(articuloData.categoria_id);
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    // Si se proporciona código de barras, verificar que no exista
    if (articuloData.codigo_barras) {
      const existente = await this.articuloRepository.findByCodigoBarras(articuloData.codigo_barras);
      if (existente) {
        throw new Error('El código de barras ya existe');
      }
    }

    return await this.articuloRepository.create({
      ...articuloData,
      created_by: createdBy
    });
  }

  async updateArticulo(id, articuloData, usuarioId, rolId) {
    const articulo = await this.articuloRepository.findById(id);
    if (!articulo) {
      throw new Error('Artículo no encontrado');
    }

    // Solo el Director puede modificar artículos
    if (rolId !== 1) {
      throw new Error('No tienes permisos para modificar artículos');
    }

    if (articuloData.categoria_id) {
      const categoria = await this.categoriaRepository.findById(articuloData.categoria_id);
      if (!categoria) {
        throw new Error('Categoría no encontrada');
      }
    }

    return await this.articuloRepository.update(id, articuloData, usuarioId);
  }

  async deleteArticulo(id, usuarioId, rolId) {
    const articulo = await this.articuloRepository.findById(id);
    if (!articulo) {
      throw new Error('Artículo no encontrado');
    }

    // Solo el Director puede eliminar artículos
    if (rolId !== 1) {
      throw new Error('No tienes permisos para eliminar artículos');
    }

    return await this.articuloRepository.delete(id, usuarioId);
  }

  async getArticuloHistorial(id) {
    const articulo = await this.articuloRepository.findById(id);
    if (!articulo) {
      throw new Error('Artículo no encontrado');
    }

    return await this.articuloRepository.getHistorial(id);
  }

  async getDashboardStats() {
    const estadisticas = await this.articuloRepository.getEstadisticas();
    const articulosPorCategoria = await this.articuloRepository.getArticulosPorCategoria();
    const articulosPorEstado = await this.articuloRepository.getArticulosPorEstado();

    return {
      estadisticas,
      articulosPorCategoria,
      articulosPorEstado
    };
  }
}
