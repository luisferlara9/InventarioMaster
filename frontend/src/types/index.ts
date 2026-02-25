export interface Usuario {
  id: number;
  tipo_documento: 'CC' | 'CE' | 'TI' | 'Pasaporte';
  numero_documento: string;
  nombre: string;
  apellido: string;
  genero: 'Masculino' | 'Femenino' | 'Otro';
  fecha_nacimiento: string;
  ciudad: string;
  direccion: string;
  correo_electronico: string;
  foto_perfil?: string;
  rol_id: number;
  activo: boolean;
  created_at: string;
}

export interface Categoria {
  id: number;
  nombre: string;
  detalle: string;
  created_at: string;
}

export interface Articulo {
  id: number;
  codigo_barras: string;
  nombre: string;
  detalles: string;
  valor: number;
  stock: number;
  ubicacion: string;
  categoria_id: number;
  categoria_nombre?: string;
  estado: 'Activo' | 'Inactivo' | 'Dado De Baja' | 'Sin Asignar' | 'Asignado' | 'Mantenimiento';
  foto?: string;
  created_at: string;
  created_by: number;
  creador_nombre?: string;
  creador_apellido?: string;
}

export interface ArticuloHistorial {
  id: number;
  articulo_id: number;
  accion: 'Creado' | 'Modificado' | 'Eliminado' | 'Cambio Estado';
  campo_modificado?: string;
  valor_anterior?: string;
  valor_nuevo?: string;
  usuario_id: number;
  nombre: string;
  apellido: string;
  fecha: string;
}

export interface DashboardStats {
  estadisticas: {
    total_articulos: number;
    activos: number;
    inactivos: number;
    mantenimiento: number;
    asignados: number;
    valor_total_inventario: number;
  };
  articulosPorCategoria: Array<{
    categoria: string;
    cantidad: number;
  }>;
  articulosPorEstado: Array<{
    estado: string;
    cantidad: number;
  }>;
}

export interface AuthResponse {
  token: string;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    correo_electronico: string;
    rol_id: number;
    foto_perfil?: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: any;
}
