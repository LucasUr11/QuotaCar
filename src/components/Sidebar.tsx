import { NavLink } from 'react-router-dom'
import logoBlanco from '../assest/logo-quotacar-blanco.png'

const link = ({ isActive }: { isActive: boolean }) =>
  'relative flex items-center rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 ' +
  (isActive
    ? 'bg-acento text-marca-navy shadow-[0_10px_24px_-12px_rgba(245,158,11,0.9)]'
    : 'text-slate-300 hover:bg-white/10 hover:text-white')

export default function Sidebar() {
  return (
    <nav className="flex flex-wrap items-center gap-2 bg-marca-navy p-3 shadow-[0_12px_40px_-30px_rgba(15,23,42,0.8)] md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:flex-col md:flex-nowrap md:items-stretch md:p-5">
      <div className="mx-auto flex items-center justify-center rounded-2xl bg-white/5 px-3 py-2 md:mx-0 md:mb-8 md:w-full md:px-4 md:py-4">
        <img src={logoBlanco} alt="QuotaCar" className="h-8 w-auto md:h-auto md:w-full" />
      </div>
      <div className="grid w-full grid-cols-2 gap-2 md:contents">
        <NavLink
          to="/" end
          className={({ isActive }) => link({ isActive }) + ' justify-center px-2 md:justify-start md:px-4'}
        >
          <span className="mr-2 text-lg md:mr-3" aria-hidden="true">+</span>
          <span className="text-center md:text-left">Nuevo presupuesto</span>
        </NavLink>

        <NavLink
          to="/historial"
          className={({ isActive }) => link({ isActive }) + ' justify-center px-2 md:justify-start md:px-4'}
        >
          <span className="mr-2 text-lg md:mr-3" aria-hidden="true">≡</span>
          <span>Historial</span>
        </NavLink>
      </div>
    </nav>
  )
}