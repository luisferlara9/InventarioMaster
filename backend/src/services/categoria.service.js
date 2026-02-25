import { CategoriaRepository } from '../repositories/categoria.repository.js';

export class CategoriaService {
  constructor() {
    this.categoriaRepository = new CategoriaRepository();
  }

  async getAllCategorias() {
    return await this.categoriaRepository.findAll();
  }

  async getCategoriaById(id) {
    const categoria = await this.categoriaRepository.findById(id);
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }
    return categoria;
  }

  async createCategoria(categoriaData, createdBy) {
    const categoriaExiste = await this.categoriaRepository.findByNombre(categoriaData.nombre);
    if (categoriaExiste) {
      throw new Error('Ya existe una categoría con ese nombre');
    }

    return await this.categoriaRepository.create({
      ...categoriaData,
      created_by: createdBy
    });
  }

  async updateCategoria(id, categoriaData) {
    const categoria = await this.categoriaRepository.findById(id);
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    if (categoriaData.nombre && categoriaData.nombre !== categoria.nombre) {
      const categoriaExiste = await this.categoriaRepository.findByNombre(categoriaData.nombre);
      if (categoriaExiste) {
        throw new Error('Ya existe una categoría con ese nombre');
      }
    }

    return await this.categoriaRepository.update(id, categoriaData);
  }

  async deleteCategoria(id) {
    const categoria = await this.categoriaRepository.findById(id);
    if (!categoria) {
      throw new Error('Categoría no encontrada');
    }

    const articulosCount = await this.categoriaRepository.countArticulos(id);
    if (articulosCount > 0) {
      throw new Error('No se puede eliminar la categoría porque tiene artículos asociados');
    }

    return await this.categoriaRepository.delete(id);
  }
}
