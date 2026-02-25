import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Eye, Download, Image as ImageIcon, Barcode as BarcodeIcon } from 'lucide-react';
import api from '@/services/api';
import { Articulo, Categoria } from '@/types';
import { useAuthStore } from '@/store/authStore';
import * as XLSX from 'xlsx';
import { formatCOP } from '@/utils/formatters';
import Barcode from 'react-barcode';

export default function Inventario() {
  const [articulos, setArticulos] = useState<Articulo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedArticulo, setSelectedArticulo] = useState<Articulo | null>(null);
  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [barcodeArticulo, setBarcodeArticulo] = useState<Articulo | null>(null);
  const { user } = useAuthStore();
  const isDirector = user?.rol_id === 1;

  const [formData, setFormData] = useState({
    codigo_barras: '',
    nombre: '',
    detalles: '',
    valor: '',
    stock: '',
    ubicacion: '',
    categoria_id: '',
    estado: 'Activo',
    foto: null as File | null
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [articulosRes, categoriasRes] = await Promise.all([
        api.get('/articulos'),
        api.get('/categorias')
      ]);
      setArticulos(articulosRes.data.data);
      setCategorias(categoriasRes.data.data);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let fotoFilename = null;

      if (formData.foto) {
        const fotoFormData = new FormData();
        fotoFormData.append('foto', formData.foto);
        const uploadRes = await api.post('/articulos/upload-photo', fotoFormData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        fotoFilename = uploadRes.data.data.filename;
      }

      const articuloData = {
        codigo_barras: formData.codigo_barras || undefined, // Si está vacío, se auto-genera en backend
        nombre: formData.nombre,
        detalles: formData.detalles,
        valor: parseFloat(formData.valor),
        stock: parseInt(formData.stock),
        ubicacion: formData.ubicacion,
        categoria_id: parseInt(formData.categoria_id),
        estado: formData.estado,
        foto: fotoFilename
      };

      if (selectedArticulo) {
        await api.put(`/articulos/${selectedArticulo.id}`, articuloData);
      } else {
        await api.post('/articulos', articuloData);
      }

      setShowModal(false);
      resetForm();
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al guardar artículo');
    }
  };

  const resetForm = () => {
    setFormData({
      codigo_barras: '',
      nombre: '',
      detalles: '',
      valor: '',
      stock: '',
      ubicacion: '',
      categoria_id: '',
      estado: 'Activo',
      foto: null
    });
    setSelectedArticulo(null);
  };

  const handleEdit = (articulo: Articulo) => {
    if (!isDirector) {
      alert('Solo el Director puede modificar artículos');
      return;
    }
    setFormData({
      codigo_barras: articulo.codigo_barras || '',
      nombre: articulo.nombre,
      detalles: articulo.detalles,
      valor: articulo.valor.toString(),
      stock: articulo.stock.toString(),
      ubicacion: articulo.ubicacion,
      categoria_id: articulo.categoria_id.toString(),
      estado: articulo.estado,
      foto: null
    });
    setSelectedArticulo(articulo);
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!isDirector) {
      alert('Solo el Director puede eliminar artículos');
      return;
    }
    if (!confirm('¿Está seguro de eliminar este artículo?')) return;

    try {
      await api.delete(`/articulos/${id}`);
      loadData();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al eliminar artículo');
    }
  };

  const exportArticulos = () => {
    const data = articulos.map(art => ({
      'Código de Barras': art.codigo_barras,
      'Nombre': art.nombre,
      'Categoría': art.categoria_nombre,
      'Valor': formatCOP(art.valor),
      'Stock': art.stock,
      'Ubicación': art.ubicacion,
      'Estado': art.estado,
      'Creado por': `${art.creador_nombre} ${art.creador_apellido}`,
      'Fecha': new Date(art.created_at).toLocaleDateString('es-CO')
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inventario');
    XLSX.writeFile(wb, `inventario_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const getEstadoColor = (estado: string) => {
    const colors: Record<string, string> = {
      'Activo': 'bg-green-100 text-green-800',
      'Inactivo': 'bg-gray-100 text-gray-800',
      'Dado De Baja': 'bg-red-100 text-red-800',
      'Sin Asignar': 'bg-blue-100 text-blue-800',
      'Asignado': 'bg-purple-100 text-purple-800',
      'Mantenimiento': 'bg-orange-100 text-orange-800'
    };
    return colors[estado] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventario</h1>
          <p className="text-gray-600 mt-1">Gestión completa de artículos</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportArticulos} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Exportar
          </button>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Nuevo Artículo
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Código</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Artículo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Categoría</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Valor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ubicación</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {articulos.map((articulo) => (
                <tr key={articulo.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => {
                        setBarcodeArticulo(articulo);
                        setShowBarcodeModal(true);
                      }}
                      className="flex items-center gap-2 text-sm font-mono text-blue-600 hover:text-blue-800 transition-colors group"
                      title="Ver código de barras"
                    >
                      <BarcodeIcon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      <span>{articulo.codigo_barras}</span>
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {articulo.foto ? (
                        <img
                          src={`http://localhost:3000/uploads/${articulo.foto}`}
                          alt={articulo.nombre}
                          className="w-10 h-10 rounded object-cover mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded bg-gray-200 flex items-center justify-center mr-3">
                          <ImageIcon className="w-5 h-5 text-gray-400" />
                        </div>
                      )}
                      <div className="text-sm font-medium text-gray-900">{articulo.nombre}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {articulo.categoria_nombre}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCOP(articulo.valor)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {articulo.stock}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {articulo.ubicacion}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${getEstadoColor(articulo.estado)}`}>
                      {articulo.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button className="text-green-600 hover:text-green-800" title="Ver historial">
                        <Eye className="w-4 h-4" />
                      </button>
                      {isDirector && (
                        <>
                          <button
                            onClick={() => handleEdit(articulo)}
                            className="text-orange-600 hover:text-orange-800"
                            title="Editar"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(articulo.id)}
                            className="text-red-600 hover:text-red-800"
                            title="Eliminar"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl m-4">
            <h2 className="text-xl font-bold mb-4">
              {selectedArticulo ? 'Editar Artículo' : 'Nuevo Artículo'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código de Barras
                  <span className="text-gray-500 text-xs ml-2">(Opcional - Se auto-genera si se deja vacío)</span>
                </label>
                <input
                  type="text"
                  value={formData.codigo_barras}
                  onChange={(e) => setFormData({ ...formData, codigo_barras: e.target.value })}
                  className="input-field"
                  placeholder="Escanear o digitar código de barras"
                  disabled={!!selectedArticulo}
                />
                {selectedArticulo && (
                  <p className="text-xs text-gray-500 mt-1">
                    El código de barras no se puede modificar
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Artículo
                  </label>
                  <input
                    type="text"
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoría
                  </label>
                  <select
                    value={formData.categoria_id}
                    onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">Seleccionar...</option>
                    {categorias.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Detalles
                </label>
                <textarea
                  value={formData.detalles}
                  onChange={(e) => setFormData({ ...formData, detalles: e.target.value })}
                  className="input-field"
                  rows={3}
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Valor
                  </label>
                  <input
                    type="number"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    className="input-field"
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock
                  </label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="input-field"
                    min="0"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    value={formData.estado}
                    onChange={(e) => setFormData({ ...formData, estado: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                    <option value="Dado De Baja">Dado De Baja</option>
                    <option value="Sin Asignar">Sin Asignar</option>
                    <option value="Asignado">Asignado</option>
                    <option value="Mantenimiento">Mantenimiento</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ubicación
                </label>
                <input
                  type="text"
                  value={formData.ubicacion}
                  onChange={(e) => setFormData({ ...formData, ubicacion: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto (PNG o JPG, máx 2MB)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => setFormData({ ...formData, foto: e.target.files?.[0] || null })}
                  className="input-field"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-primary">
                  {selectedArticulo ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Código de Barras */}
      {showBarcodeModal && barcodeArticulo && (
        <div className="modal-overlay" onClick={() => setShowBarcodeModal(false)}>
          <div className="modal-content max-w-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="p-8">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Código de Barras</h2>
                  <p className="text-gray-600 mt-1">{barcodeArticulo.nombre}</p>
                </div>
                <button
                  onClick={() => setShowBarcodeModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Información del Artículo */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl p-6 mb-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Categoría</p>
                    <p className="text-lg text-gray-900">{barcodeArticulo.categoria_nombre}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Valor</p>
                    <p className="text-lg text-gray-900">{formatCOP(barcodeArticulo.valor)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Stock</p>
                    <p className="text-lg text-gray-900">{barcodeArticulo.stock} unidades</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-600">Ubicación</p>
                    <p className="text-lg text-gray-900">{barcodeArticulo.ubicacion}</p>
                  </div>
                </div>
              </div>

              {/* Código de Barras Visual */}
              <div className="bg-white rounded-2xl border-2 border-gray-200 p-8 flex flex-col items-center justify-center">
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-600 text-center">Código de Barras</p>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-lg">
                  <Barcode 
                    value={barcodeArticulo.codigo_barras}
                    format="CODE128"
                    width={2}
                    height={80}
                    displayValue={true}
                    fontSize={16}
                    margin={10}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-4 text-center">
                  Escanea este código con tu lector de códigos de barras
                </p>
              </div>

              {/* Botones de Acción */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="flex-1 btn-primary flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Imprimir
                </button>
                <button
                  onClick={() => setShowBarcodeModal(false)}
                  className="flex-1 btn-secondary"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
