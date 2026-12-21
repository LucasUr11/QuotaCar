import { useState } from 'react'
import { HashRouter, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Sidebar from './components/Sidebar'
import Splash from './components/Splash'
import Calculadora from './pages/Calculadora'
import Historial from './pages/Historial'
import Login from './pages/Login'
import SinAcceso from './pages/SinAcceso'
import Perfil from './pages/Perfil'

function Contenido() {
  const [sidebarVisible, setSidebarVisible] = useState(true)

  return (
    <HashRouter>
      <div className="min-h-screen md:flex md:items-stretch">
        <Sidebar abierto={sidebarVisible} onToggle={() => setSidebarVisible((visible) => !visible)} />
        <div className="min-w-0 flex-1">
          <Calculadora />
          <Routes>
            <Route path="/historial" element={<Historial />} />
            <Route path="/perfil" element={<Perfil />} /> 
            <Route path="*" element={null} />
          </Routes>
        </div>
      </div>
    </HashRouter>
  )
}

function Gate() {
  const { estado, splash } = useAuth()
  if (estado === 'cargando' || splash) return <Splash />
  if (estado === 'sin-sesion') return <Login />
  if (estado === 'sin-acceso') return <SinAcceso />
  return <Contenido />
}

export default function App() {
  return (
    <AuthProvider>
      <Gate />
    </AuthProvider>
  )
}