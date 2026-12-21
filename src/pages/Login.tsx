import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'
import { Input } from '../components/Field'
import logo from '../assets/logo-quotacar.png'
import logoBlanco from '../assets/logo-quotacar-blanco.png'

function mensaje(e: unknown): string {
  const code = (e as { code?: string }).code ?? ''
  if (['auth/invalid-credential', 'auth/user-not-found', 'auth/wrong-password', 'auth/invalid-email'].includes(code))
    return 'Usuario o contraseña incorrectos.'
  if (code === 'auth/too-many-requests') return 'Demasiados intentos. Esperá unos minutos y volvé a probar.'
  if (code === 'auth/network-request-failed') return 'No hay conexión. Revisá tu internet.'
  if (code === 'auth/user-disabled') return 'Este usuario está deshabilitado.'
  return 'No se pudo iniciar sesión.'
}

export default function Login() {
  const { ingresar } = useAuth()
  const [usuario, setUsuario] = useState('')
  const [clave, setClave] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (!usuario.trim() || !clave) return setError('Completá usuario y contraseña.')
    setError('')
    setEnviando(true)
    try {
      await ingresar(usuario, clave)
    } catch (err) {
      setError(mensaje(err))
      setEnviando(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-fondo p-4 dark:bg-slate-950">
      <form onSubmit={enviar} className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <img src={logo} alt="QuotaCar" className="mb-6 w-full dark:hidden" />
        <img src={logoBlanco} alt="QuotaCar" className="mb-6 hidden w-full dark:block" />
        <Input label="Usuario" value={usuario} onChange={(e) => setUsuario(e.target.value)} autoComplete="username" autoCapitalize="none" autoFocus />
        <div className="mt-3">
          <Input label="Contraseña" type="password" value={clave} onChange={(e) => setClave(e.target.value)} autoComplete="current-password" />
        </div>
        {error && <p className="mt-3 text-sm text-orange-700 dark:text-orange-400">{error}</p>}
        <button
          type="submit" disabled={enviando}
          className="mt-5 w-full cursor-pointer rounded-lg bg-acento px-5 py-3 font-bold text-marca-navy hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>
    </div>
  )
}