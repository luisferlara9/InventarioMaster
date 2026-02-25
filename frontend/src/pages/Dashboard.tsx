import { useEffect, useState } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Package, TrendingUp, AlertCircle, Wrench, DollarSign, TrendingDown } from 'lucide-react';
import api from '@/services/api';
import { DashboardStats } from '@/types';
import { formatCOP } from '@/utils/formatters';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await api.get('/articulos/dashboard/stats');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error al cargar estadísticas:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="spinner mb-4"></div>
          <p className="text-gray-600 font-medium">Cargando estadísticas...</p>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="card text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">No hay datos disponibles</p>
        </div>
      </div>
    );
  }

  const { estadisticas, articulosPorCategoria, articulosPorEstado } = stats;

  const statCards = [
    {
      title: 'Total Artículos',
      value: estadisticas.total_articulos,
      icon: Package,
      gradient: 'from-blue-500 to-blue-600',
      iconBg: 'bg-blue-500',
      change: '+12%',
      changeType: 'up'
    },
    {
      title: 'Artículos Activos',
      value: estadisticas.activos,
      icon: TrendingUp,
      gradient: 'from-green-500 to-emerald-600',
      iconBg: 'bg-green-500',
      change: '+8%',
      changeType: 'up'
    },
    {
      title: 'En Mantenimiento',
      value: estadisticas.mantenimiento,
      icon: Wrench,
      gradient: 'from-orange-500 to-amber-600',
      iconBg: 'bg-orange-500',
      change: '-3%',
      changeType: 'down'
    },
    {
      title: 'Inactivos',
      value: estadisticas.inactivos,
      icon: AlertCircle,
      gradient: 'from-red-500 to-pink-600',
      iconBg: 'bg-red-500',
      change: '-5%',
      changeType: 'down'
    },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-gray-600 mt-2 font-medium">Análisis y estadísticas del inventario en tiempo real</p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary">
            <span className="flex items-center gap-2">
              📊 Exportar Reporte
            </span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => (
          <div key={index} className="stat-card group" style={{ animationDelay: `${index * 100}ms` }}>
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">{card.title}</p>
                <p className="text-4xl font-bold text-gray-900 mt-3">{card.value}</p>
                <div className="flex items-center gap-2 mt-2">
                  {card.changeType === 'up' ? (
                    <TrendingUp className="w-4 h-4 text-green-500" />
                  ) : (
                    <TrendingDown className="w-4 h-4 text-red-500" />
                  )}
                  <span className={`text-sm font-semibold ${card.changeType === 'up' ? 'text-green-500' : 'text-red-500'}`}>
                    {card.change}
                  </span>
                  <span className="text-xs text-gray-500">vs mes anterior</span>
                </div>
              </div>
              <div className={`stat-card-icon bg-gradient-to-br ${card.gradient}`}>
                <card.icon className="w-7 h-7 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Valor Total Card */}
      <div className="card-gradient relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white/90">Valor Total del Inventario</h3>
            </div>
            <p className="text-5xl font-bold text-white mt-4">
              {formatCOP(estadisticas.valor_total_inventario || 0)}
            </p>
            <p className="text-white/80 mt-2 font-medium">COP - Pesos Colombianos</p>
          </div>
          <div className="hidden lg:block">
            <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <div className="w-24 h-24 bg-white/30 rounded-full flex items-center justify-center">
                <TrendingUp className="w-12 h-12 text-white" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Bar Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Artículos por Categoría</h3>
              <p className="text-sm text-gray-500 mt-1">Distribución del inventario</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <BarChart className="w-6 h-6 text-white" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={articulosPorCategoria}>
              <defs>
                <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.8}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="categoria" stroke="#6b7280" style={{ fontSize: '12px' }} />
              <YAxis stroke="#6b7280" style={{ fontSize: '12px' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                }} 
              />
              <Legend />
              <Bar dataKey="cantidad" fill="url(#colorBar)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pie Chart */}
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl font-bold text-gray-900">Distribución por Estado</h3>
              <p className="text-sm text-gray-500 mt-1">Estado actual de artículos</p>
            </div>
            <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
              <PieChart className="w-6 h-6 text-white" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={320}>
            <PieChart>
              <Pie
                data={articulosPorEstado}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ estado, cantidad, percent }) => `${estado}: ${cantidad} (${(percent * 100).toFixed(0)}%)`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="cantidad"
              >
                {articulosPorEstado.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                  border: 'none', 
                  borderRadius: '12px',
                  boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
                }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card bg-gradient-to-br from-purple-500 to-indigo-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm font-semibold">Artículos Asignados</p>
              <p className="text-4xl font-bold mt-2">{estadisticas.asignados}</p>
            </div>
            <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm">
              <Package className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-pink-500 to-rose-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm font-semibold">Categorías Activas</p>
              <p className="text-4xl font-bold mt-2">{articulosPorCategoria.length}</p>
            </div>
            <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-cyan-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm font-semibold">Valor Promedio</p>
              <p className="text-4xl font-bold mt-2">
                {formatCOP(
                  estadisticas.total_articulos > 0 
                    ? Math.round(estadisticas.valor_total_inventario / estadisticas.total_articulos)
                    : 0
                )}
              </p>
            </div>
            <div className="p-4 bg-white/20 rounded-xl backdrop-blur-sm">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
