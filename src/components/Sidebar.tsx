import { NavLink } from 'react-router-dom'

const link = ({ isActive }: { isActive: boolean }) =>
  'rounded-lg px-3 py-2 text-sm font-medium ' +
  (isActive
    ? 'bg-blue-600 text-white'
    : 'text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800')

export default function Sidebar() {
  return (
    <nav className="flex gap-2 border-b border-slate-200 bg-white p-3 md:sticky md:top-0 md:h-screen md:w-56 md:shrink-0 md:flex-col md:border-b-0 md:border-r dark:border-slate-800 dark:bg-slate-900">
      <p className="hidden px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-500 md:block dark:text-slate-400">
        Presupuestos
      </p>
      <NavLink 
        to="/" 
        end 
        className={link}
      >
        Nuevo presupuesto
      </NavLink>
      
      <NavLink 
        to="/historial" 
        className={link}
      >
        Historial
      </NavLink>
    </nav>
  )
}