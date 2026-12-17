import { HashRouter, Route, Routes } from 'react-router-dom'
import Sidebar from './components/Sidebar'
import Calculadora from './pages/Calculadora'
import Historial from './pages/Historial'

export default function App() {
  return (
    <HashRouter>
      <div className="min-h-screen md:flex">
        <Sidebar />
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