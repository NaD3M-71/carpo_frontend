import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from './layout/MainLayout'
import Home from './pages/Home'
import Login from './pages/Login'
import TorneosIndex from './pages/Torneos'
import TorneosDetalle from './pages/TorneoDetalle'
import InscripcionTorneo from './pages/InscripcionTorneo'
import InscribirArqueros from './pages/InscribirArqueros'
import { useAuth } from './context/AuthContext'
import type { JSX } from 'react'
import ResultadosTorneo from './components/torneos/ResultadoTorneo'
import Registro from './pages/Registro'
import Arqueros from './pages/Arqueros'
import ArqueroDetalle from './pages/ArqueroDetalle'
import Galeria from './pages/Galeria'
import PerfilArquero from './pages/Perfil'
import EditarPerfil from './pages/EditarPerfil'
import CopaCarpoResultados from './pages/CopaCarpoResultados'
import OlvidePassword from './pages/Auth/OlvidePassword'
import ResetPassword from './pages/Auth/ResetPassword'
import DemoTanstack from './pages/DemoTanstack'
import AdminEdiciones from './pages/AdminEdiciones'
import PanelAdmin from './pages/PanelAdmin'

function App() {
  const AdminRoute = ({
    children,
    roles = ['ADMIN', 'SUPERADMIN'],
  }: {
    children: JSX.Element
    roles?: string[]
  }) => {
    const { user } = useAuth()

    if (!user) return <Navigate to="/" replace />
    if (!roles.includes(user.rol)) {
      return <Navigate to="/" replace />
    }

    return children
  }

  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/olvide-password" element={<OlvidePassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/arqueros" element={<Arqueros />} />
        <Route path="/arqueros/:id" element={<ArqueroDetalle />} />
        <Route path="/galeria" element={<Galeria />} />
        <Route path="/demo-tanstack" element={<DemoTanstack />} />
        <Route path="/perfil" element={<PerfilArquero />} />
        <Route path="/editar-perfil" element={<EditarPerfil />} />

        <Route path="/torneos" element={<TorneosIndex />} />
        <Route path="/copa-carpo" element={<CopaCarpoResultados />} />
        <Route path="/copa-carpo/:anio" element={<CopaCarpoResultados />} />
        <Route
          path="/admin"
          element={
            <AdminRoute roles={['ADMIN', 'SUPERADMIN', 'TESORERO']}>
              <PanelAdmin />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/ediciones"
          element={
            <AdminRoute>
              <AdminEdiciones />
            </AdminRoute>
          }
        />
        <Route path="/torneos/:id" element={<TorneosDetalle />} />
        <Route path="/torneos/:id/inscribirse" element={<InscripcionTorneo />} />

        <Route
          path="/torneos/:id/admin/inscribir"
          element={
            <AdminRoute>
              <InscribirArqueros />
            </AdminRoute>
          }
        />
        <Route
          path="/torneos/:id/admin/resultados"
          element={
            <AdminRoute>
              <ResultadosTorneo />
            </AdminRoute>
          }
        />
        </Route>
    </Routes>
  )
}

export default App
