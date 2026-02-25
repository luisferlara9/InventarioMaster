import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Auxiliares from './pages/Auxiliares';
import Categorias from './pages/Categorias';
import Inventario from './pages/Inventario';
import MainLayout from './layouts/MainLayout';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/"
          element={
            <PrivateRoute>
              <MainLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="auxiliares" element={<Auxiliares />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="inventario" element={<Inventario />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
