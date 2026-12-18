import { NavLink } from 'react-router-dom'
import logoBlanco from '../assest/logo-quotacar-blanco.png'

const link = ({ isActive }: { isActive: boolean }) =>
  'relative flex items-center rounded-2xl px-4 py-3 text-sm font-semibold transition duration-200 ' +
  (isActive
    ? 'bg-acento text-marca-navy shadow-[0_10px_24px_-12px_rgba(245,158,11,0.9)]'
    : 'text-slate-300 hover:bg-white/10 hover:text-white')

export default function Sidebar() {
  return (
    <nav className="flex items-center gap-2 bg-marca-navy p-3 shadow-[12px_0_40px_-30px_rgba(15,23,42,0.8)] md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:flex-col md:items-stretch md:p-5">
      <div className="mr-1 flex items-center rounded-2xl bg-white/5 px-3 py-2 md:mb-8 md:mr-0 md:px-4 md:py-4">
        <img src={logoBlanco} alt="QuotaCar" className="h-8 w-auto md:h-auto md:w-full" />
      </div>
      <NavLink
        to="/" end
        className={link}
      >
        <span className="mr-3 text-lg" aria-hidden="true">+</span>
        <span>Nuevo presupuesto</span>
      </NavLink>

      <NavLink
        to="/historial"
        className={link}
      >
        <span className="mr-3 text-lg" aria-hidden="true">≡</span>
        <span>Historial</span>
      </NavLink>
    </nav>
  )
}