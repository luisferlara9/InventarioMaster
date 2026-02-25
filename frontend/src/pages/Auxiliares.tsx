import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Eye, Power, Download, Upload, X } from 'lucide-react';
import api from '@/services/api';
import { Usuario } from '@/types';
import * as XLSX from 'xlsx';

export default function Auxiliares() {
  const [auxiliares, setAuxiliares] = useState<Usuario[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detallesAuxiliar, setDetallesAuxiliar] = useState<any>(null);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    tipo_documento: 'CC',
    numero_documento: '',
    nombre: '',
    apellido: '',
    genero: 'Masculino',
    fecha_nacimiento: '',
    ciudad: '',
    direccion: '',
    correo_electronico: '',
    password: '',
    foto_perfil: null as File | null
  });

  useEffect(() => {
    loadAuxiliares();
  }, []);

  const loadAuxiliares = async () => {
    try {
      const response = await api.get('/usuarios');
      setAuxiliares(response.data.data);
    } catch (error) {
      console.error('Error al cargar auxiliares:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      let fotoFilename = null;

      if (formData.foto_perfil) {
        const fotoFormData = new FormData();
        fotoFormData.append('foto', formData.foto_perfil);
        const uploadRes = await api.post('/usuarios/upload-photo', fotoFormData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        fotoFilename = uploadRes.data.data.filename;
      }

      const auxiliarData: any = {
        tipo_documento: formData.tipo_documento,
        numero_documento: formData.numero_documento,
        nombre: formData.nombre,
        apellido: formData.apellido,
        genero: formData.genero,
        fecha_nacimiento: formData.fecha_nacimiento,
        ciudad: formData.ciudad,
        direccion: formData.direccion,
        correo_electronico: formData.correo_electronico
      };

      // Solo incluir password si no está vacío
      if (formData.password && formData.password.trim() !== '') {
        auxiliarData.password = formData.password;
      }

      // Solo incluir foto_perfil si se subió una nueva
      if (fotoFilename) {
        auxiliarData.foto_perfil = fotoFilename;
      }

      if (editingId) {
        await api.put(`/usuarios/${editingId}`, auxiliarData);
      } else {
        await api.post('/usuarios', auxiliarData);
      }

      setShowModal(false);
      resetForm();
      loadAuxiliares();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al guardar auxiliar');
    }
  };

  const resetForm = () => {
    setFormData({
      tipo_documento: 'CC',
      numero_documento: '',
      nombre: '',
      apellido: '',
      genero: 'Masculino',
      fecha_nacimiento: '',
      ciudad: '',
      direccion: '',
      correo_electronico: '',
      password: '',
      foto_perfil: null
    });
    setEditingId(null);
  };

  const handleEdit = (auxiliar: Usuario) => {
    // Formatear fecha para input type="date" (YYYY-MM-DD)
    const fechaFormateada = auxiliar.fecha_nacimiento.split('T')[0];
    
    setFormData({
      tipo_documento: auxiliar.tipo_documento,
      numero_documento: auxiliar.numero_documento,
      nombre: auxiliar.nombre,
      apellido: auxiliar.apellido,
      genero: auxiliar.genero,
      fecha_nacimiento: fechaFormateada,
      ciudad: auxiliar.ciudad,
      direccion: auxiliar.direccion,
      correo_electronico: auxiliar.correo_electronico,
      password: '',
      foto_perfil: null
    });
    setEditingId(auxiliar.id);
    setShowModal(true);
  };

  const toggleActive = async (id: number, activo: boolean) => {
    try {
      await api.patch(`/usuarios/${id}/toggle-active`, { activo: !activo });
      loadAuxiliares();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al cambiar estado');
    }
  };

  const deleteAuxiliar = async (id: number) => {
    if (!confirm('¿Está seguro de eliminar este auxiliar?')) return;
    
    try {
      await api.delete(`/usuarios/${id}`);
      loadAuxiliares();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al eliminar auxiliar');
    }
  };

  const viewDetails = async (id: number) => {
    try {
      const response = await api.get(`/usuarios/${id}/details`);
      setDetallesAuxiliar(response.data.data);
      setShowDetailsModal(true);
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error al cargar detalles');
    }
  };

  const generateTemplate = () => {
    const template = [
      {
        tipo_documento: 'CC',
        numero_documento: '1234567890',
        nombre: 'Juan',
        apellido: 'Pérez',
        genero: 'Masculino',
        fecha_nacimiento: '1990-01-01',
        ciudad: 'Bogotá',
        direccion: 'Calle 123 #45-67',
        correo_electronico: 'juan.perez@ejemplo.com',
        password: 'Password123!'
      }
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Plantilla');
    XLSX.writeFile(wb, 'plantilla_auxiliares.xlsx');
  };

  const exportAuxiliares = () => {
    const data = auxiliares.map(aux => ({
      'Tipo Documento': aux.tipo_documento,
      'Número Documento': aux.numero_documento,
      'Nombre': aux.nombre,
      'Apellido': aux.apellido,
      'Género': aux.genero,
      'Fecha Nacimiento': aux.fecha_nacimiento,
      'Edad': calcularEdad(aux.fecha_nacimiento),
      'Ciudad': aux.ciudad,
      'Dirección': aux.direccion,
      'Correo': aux.correo_electronico,
      'Estado': aux.activo ? 'Activo' : 'Inactivo'
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Auxiliares');
    XLSX.writeFile(wb, `auxiliares_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        await api.post('/usuarios/bulk', { usuarios: jsonData });
        alert('Carga masiva completada');
        loadAuxiliares();
      } catch (error: any) {
        alert(error.response?.data?.message || 'Error en carga masiva');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const calcularEdad = (fechaNacimiento: string) => {
    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);
    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }
    return edad;
  };

  if (loading) {
    return <div className="text-center py-12">Cargando...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestión de Auxiliares</h1>
          <p className="text-gray-600 mt-1">Administra los auxiliares de almacén</p>
        </div>
        <div className="flex gap-2">
          <button onClick={generateTemplate} className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Plantilla
          </button>
          <label className="btn-secondary flex items-center gap-2 cursor-pointer">
            <Upload className="w-4 h-4" />
            Cargar Masivo
            <input type="file" accept=".xlsx,.xls" onChange={handleBulkUpload} className="hidden" />
          </label>
          <button onClick={exportAuxiliares} className="btn-secondary flex items-center gap-2">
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
            Nuevo Auxiliar
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Documento</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nombre</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Edad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ciudad</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Correo</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auxiliares.map((aux) => (
                <tr key={aux.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {aux.tipo_documento} {aux.numero_documento}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center mr-3">
                        <span className="text-primary-600 text-xs font-semibold">
                          {aux.nombre[0]}{aux.apellido[0]}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-gray-900">
                        {aux.nombre} {aux.apellido}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {calcularEdad(aux.fecha_nacimiento)} años
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aux.ciudad}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{aux.correo_electronico}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      aux.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {aux.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex gap-2">
                      <button
                        onClick={() => toggleActive(aux.id, aux.activo)}
                        className="text-blue-600 hover:text-blue-800"
                        title={aux.activo ? 'Desactivar' : 'Activar'}
                      >
                        <Power className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => viewDetails(aux.id)}
                        className="text-green-600 hover:text-green-800"
                        title="Ver detalles"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(aux)}
                        className="text-orange-600 hover:text-orange-800"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteAuxiliar(aux.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Eliminar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Crear/Editar */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl m-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {editingId ? 'Editar Auxiliar' : 'Nuevo Auxiliar'}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  resetForm();
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Documento *
                  </label>
                  <select
                    value={formData.tipo_documento}
                    onChange={(e) => setFormData({ ...formData, tipo_documento: e.target.value as any })}
                    className="input-field"
                    required
                  >
                    <option value="CC">Cédula de Ciudadanía</option>
                    <option value="CE">Cédula de Extranjería</option>
                    <option value="TI">Tarjeta de Identidad</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Número de Documento *
                  </label>
                  <input
                    type="text"
                    value={formData.numero_documento}
                    onChange={(e) => setFormData({ ...formData, numero_documento: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre *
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
                    Apellido *
                  </label>
                  <input
                    type="text"
                    value={formData.apellido}
                    onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Género *
                  </label>
                  <select
                    value={formData.genero}
                    onChange={(e) => setFormData({ ...formData, genero: e.target.value as any })}
                    className="input-field"
                    required
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Femenino">Femenino</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha de Nacimiento *
                  </label>
                  <input
                    type="date"
                    value={formData.fecha_nacimiento}
                    onChange={(e) => setFormData({ ...formData, fecha_nacimiento: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    value={formData.ciudad}
                    onChange={(e) => setFormData({ ...formData, ciudad: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Dirección *
                  </label>
                  <input
                    type="text"
                    value={formData.direccion}
                    onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo Electrónico *
                </label>
                <input
                  type="email"
                  value={formData.correo_electronico}
                  onChange={(e) => setFormData({ ...formData, correo_electronico: e.target.value })}
                  className="input-field"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contraseña {editingId ? '(dejar vacío para no cambiar)' : '*'}
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="input-field"
                  required={!editingId}
                  minLength={8}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Foto de Perfil (PNG o JPG, máx 2MB)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => setFormData({ ...formData, foto_perfil: e.target.files?.[0] || null })}
                  className="input-field"
                />
              </div>

              <div className="flex gap-2 justify-end pt-4">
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
                  {editingId ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detalles */}
      {showDetailsModal && detallesAuxiliar && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
          <div className="bg-white rounded-lg p-6 w-full max-w-3xl m-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Hoja de Vida del Auxiliar</h2>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Nombre Completo</p>
                  <p className="font-semibold">{detallesAuxiliar.nombre} {detallesAuxiliar.apellido}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Documento</p>
                  <p className="font-semibold">{detallesAuxiliar.tipo_documento} {detallesAuxiliar.numero_documento}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Género</p>
                  <p className="font-semibold">{detallesAuxiliar.genero}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Edad</p>
                  <p className="font-semibold">{calcularEdad(detallesAuxiliar.fecha_nacimiento)} años</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Ciudad</p>
                  <p className="font-semibold">{detallesAuxiliar.ciudad}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Dirección</p>
                  <p className="font-semibold">{detallesAuxiliar.direccion}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Correo Electrónico</p>
                  <p className="font-semibold">{detallesAuxiliar.correo_electronico}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Estado</p>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    detallesAuxiliar.activo ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {detallesAuxiliar.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-3">Artículos Ingresados al Sistema</h3>
                {detallesAuxiliar.articulos_creados && detallesAuxiliar.articulos_creados.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">ID</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Nombre</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Categoría</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Estado</th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Fecha</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {detallesAuxiliar.articulos_creados.map((art: any) => (
                          <tr key={art.id}>
                            <td className="px-4 py-2 text-sm">#{art.id}</td>
                            <td className="px-4 py-2 text-sm">{art.nombre}</td>
                            <td className="px-4 py-2 text-sm">{art.categoria_nombre}</td>
                            <td className="px-4 py-2 text-sm">{art.estado}</td>
                            <td className="px-4 py-2 text-sm">{new Date(art.created_at).toLocaleDateString('es-CO')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">No ha ingresado artículos al sistema</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
