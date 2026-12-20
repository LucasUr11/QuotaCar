import { HashRouter, Route, Routes } from 'react-router-dom'
import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Calculadora from './pages/Calculadora'
import Historial from './pages/Historial'

export default function App() {
  const [sidebarVisible, setSidebarVisible] = useState(true)

  return (
    <HashRouter>
      <div className="min-h-screen md:flex md:items-stretch">
        <Sidebar
          abierto={sidebarVisible}
          onToggle={() => setSidebarVisible((visible) => !visible)}
        />
        <div className="min-w-0 flex-1">
          <Calculadora />
          <Routes>
            <Route path="/historial" element={<Historial />} />
            <Route path="*" element={null} />
          </Routes>
        </div>
      </div>
    </HashRouter>
  )
}
