import { NavLink } from 'react-router-dom'
import logoBlanco from '../assets/logo-quotacar-blanco.png'
import { useAuth } from '../context/AuthContext'
import { nombreCompleto } from '../data/usuarios'
import Avatar from './Avatar'

const favicon = '/favicon.png'

type SidebarProps = {
  abierto: boolean
  onToggle: () => void
}

const link = ({ isActive }: { isActive: boolean }) =>
  'relative flex cursor-pointer items-center justify-center rounded-2xl py-3 pl-2 pr-2 text-sm font-semibold transition-[gap,background-color,color,box-shadow] duration-300 ease-out md:justify-start md:pl-[26px] md:pr-4 ' +
  (isActive
    ? 'bg-acento text-marca-navy shadow-[0_10px_24px_-12px_rgba(245,158,11,0.9)]'
    : 'text-slate-300 hover:bg-white/10 hover:text-white')

export default function Sidebar({ abierto, onToggle }: SidebarProps) {

  const { usuario, salir } = useAuth()

  const label = (abierto: boolean) =>
    'grid overflow-hidden text-left transition-[grid-template-columns,opacity] duration-300 ease-out motion-reduce:transition-none ' +
    (abierto ? 'grid-cols-[1fr] opacity-100' : 'grid-cols-[0fr] opacity-0')

  return (
    <nav
      className={
        'flex shrink-0 flex-col gap-2 overflow-hidden bg-marca-navy p-3 shadow-[0_12px_40px_-30px_rgba(15,23,42,0.8)] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:h-screen md:py-5 ' +
        (abierto ? 'md:w-64' : 'md:w-24')
      }
    >
      <div
        className={
          'flex items-center transition-[gap] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ' +
          (abierto ? 'gap-2' : 'gap-1')
        }
      >
        <div
          className={
            'flex h-12 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl px-3 transition-[width,height,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:flex-none md:justify-start ' +
            (abierto ? 'md:h-24 md:w-47 md:px-4' : 'md:h-10 md:w-9 md:px-0')
          }
        >
          {abierto ? (
            <img
              src={logoBlanco}
              alt="QuotaCar"
              className="h-8 w-auto max-w-none shrink-0 md:h-auto md:w-39"
            />
          ) : (
            <img
              src={favicon}
              alt="QuotaCar"
              className="h-8 w-8 shrink-0 object-contain md:h-8 md:w-8"
            />
          )}
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={
            'grid shrink-0 cursor-pointer place-items-center rounded-xl border border-white/15 bg-white/10 text-slate-200 shadow-sm transition-[width,height,background-color,border-color,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-amber-300/60 hover:bg-amber-300 hover:text-marca-navy focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60 motion-reduce:transition-none ' +
            (abierto ? 'h-10 w-10 md:h-9 md:w-9' : 'h-10 w-10 md:h-8 md:w-8')
          }
          aria-label={abierto ? 'Cerrar barra lateral' : 'Abrir barra lateral'}
          aria-expanded={abierto}
          title={abierto ? 'Cerrar barra lateral' : 'Abrir barra lateral'}
        >
          <svg
            className={
              'h-5 w-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ' +
              (abierto ? '' : 'rotate-180')
            }
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 md:mt-4 md:grid-cols-1">
        <NavLink
          to="/" end
          className={({ isActive }) => link({ isActive }) + (abierto ? ' gap-2 md:gap-3' : ' gap-0')}
          aria-label={abierto ? undefined : 'Nuevo presupuesto'}
          title={abierto ? undefined : 'Nuevo presupuesto'}
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center" aria-hidden="true">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
              <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className={label(abierto)}>
            <span className="min-w-0 overflow-hidden whitespace-nowrap">Nuevo presupuesto</span>
          </span>
        </NavLink>

        <NavLink
          to="/historial"
          className={({ isActive }) => link({ isActive }) + (abierto ? ' gap-2 md:gap-3' : ' gap-0')}
          aria-label={abierto ? undefined : 'Historial'}
          title={abierto ? undefined : 'Historial'}
        >
          <span className="grid h-5 w-5 shrink-0 place-items-center" aria-hidden="true">
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
              <path
                d="M3 12a9 9 0 1 0 2.64-6.36M3 4v4.5h4.5M12 7.5V12l3 2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={label(abierto)}>
            <span className="min-w-0 overflow-hidden whitespace-nowrap">Historial</span>
          </span>
        </NavLink>

        <NavLink to="/perfil" className={link}>Mi perfil</NavLink>

      </div>
      {usuario && (
        <div className="mt-auto flex items-center gap-2 text-sm text-slate-300 md:flex-col md:items-stretch md:border-t md:border-white/10 md:pt-4">
          <div className={abierto ? 'min-w-0' : 'hidden'}>
            <div className="flex items-center gap-2">
              <Avatar nombre={usuario.nombre} apellido={usuario.apellido} foto={usuario.foto} className="h-9 w-9" />
              <p className="font-medium text-white">{nombreCompleto(usuario)}</p>
            </div>
            <p className="hidden text-xs capitalize md:block">{usuario.rol}</p>
          </div>
          <button
            type="button"
            onClick={() => void salir()}
            className="grid h-9 cursor-pointer place-items-center rounded-md border border-white/20 px-2 text-xs font-medium transition hover:bg-white/10 md:w-full"
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            {abierto ? (
              <span>Cerrar sesión</span>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 5H5v14h5M14 8l4 4-4 4M18 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        </div>
      )}
    </nav>
  )
}

