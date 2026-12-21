import { useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { useAuth } from '../context/AuthContext'
import { cambiarClave } from '../data/cuenta'
import { reducirImagen } from '../lib/imagen'
import { Input } from '../components/Field'
import Avatar from '../components/Avatar'
import type { Usuario } from '../types'

type Msg = { ok: boolean; texto: string } | null

const card = 'rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900'
const ambar = 'rounded-lg bg-acento px-5 py-2.5 font-bold text-marca-navy hover:bg-amber-400 disabled:opacity-60'
const borde =
  'rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'

function Aviso({ msg }: { msg: Msg }): ReactNode {
  if (!msg) return null
  return (
    <p className={'mt-3 text-sm ' + (msg.ok ? 'text-teal-700 dark:text-marca-verde' : 'text-orange-700 dark:text-orange-400')}>
      {msg.texto}
    </p>
  )
}

function Datos({ usuario }: { usuario: Usuario }) {
  const { actualizarPerfil } = useAuth()
  const [nombre, setNombre] = useState(usuario.nombre)
  const [apellido, setApellido] = useState(usuario.apellido)
  const [foto, setFoto] = useState(usuario.foto)
  const [msg, setMsg] = useState<Msg>(null)
  const [guardando, setGuardando] = useState(false)

  const elegirFoto = async (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0]
    e.target.value = ''
    if (!archivo) return
    try {
      setFoto(await reducirImagen(archivo))
      setMsg(null)
    } catch {
      setMsg({ ok: false, texto: 'No se pudo leer esa imagen. Probá con una foto JPG o PNG.' })
    }
  }

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    if (!nombre.trim() || !apellido.trim()) return setMsg({ ok: false, texto: 'Completá nombre y apellido.' })
    setGuardando(true)
    setMsg(null)
    try {
      await actualizarPerfil({ nombre: nombre.trim(), apellido: apellido.trim(), foto })
      setMsg({ ok: true, texto: 'Perfil actualizado.' })
    } catch (err) {
      console.error('No se pudo guardar el perfil', err)
      setMsg({ ok: false, texto: 'No se pudo guardar el perfil.' })
    }
    setGuardando(false)
  }

  return (
    <form onSubmit={guardar} className={card}>
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Mis datos</h2>
      <div className="mb-4 flex items-center gap-4">
        <Avatar nombre={nombre} apellido={apellido} foto={foto} className="h-20 w-20" />
        <div className="flex flex-wrap gap-2">
          <label className={borde + ' cursor-pointer'}>
            Elegir foto
            <input type="file" accept="image/*" className="hidden" onChange={elegirFoto} />
          </label>
          {foto && <button type="button" className={borde} onClick={() => setFoto('')}>Quitar foto</button>}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Input label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <Input label="Apellido" value={apellido} onChange={(e) => setApellido(e.target.value)} />
      </div>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Rol: {usuario.rol}</p>
      <Aviso msg={msg} />
      <button type="submit" disabled={guardando} className={ambar + ' mt-4'}>
        {guardando ? 'Guardando…' : 'Guardar cambios'}
      </button>
    </form>
  )
}

function mensajeClave(e: unknown): string {
  const code = (e as { code?: string }).code ?? ''
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') return 'La contraseña actual no es correcta.'
  if (code === 'auth/weak-password') return 'La contraseña nueva es muy débil.'
  if (code === 'auth/too-many-requests') return 'Demasiados intentos. Esperá unos minutos y volvé a probar.'
  if (code === 'auth/requires-recent-login') return 'Cerrá sesión, volvé a entrar y probá de nuevo.'
  return 'No se pudo cambiar la contraseña.'
}

function Clave() {
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetir, setRepetir] = useState('')
  const [msg, setMsg] = useState<Msg>(null)
  const [enviando, setEnviando] = useState(false)

  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (nueva.length < 8) return setMsg({ ok: false, texto: 'La contraseña nueva debe tener al menos 8 caracteres.' })
    if (nueva !== repetir) return setMsg({ ok: false, texto: 'Las contraseñas nuevas no coinciden.' })
    setEnviando(true)
    setMsg(null)
    try {
      await cambiarClave(actual, nueva)
      setActual('')
      setNueva('')
      setRepetir('')
      setMsg({ ok: true, texto: 'Contraseña actualizada.' })
    } catch (err) {
      setMsg({ ok: false, texto: mensajeClave(err) })
    }
    setEnviando(false)
  }

  return (
    <form onSubmit={enviar} className={card}>
      <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Cambiar contraseña</h2>
      <div className="space-y-3">
        <Input label="Contraseña actual" type="password" value={actual} onChange={(e) => setActual(e.target.value)} autoComplete="current-password" />
        <Input label="Contraseña nueva (mínimo 8 caracteres)" type="password" value={nueva} onChange={(e) => setNueva(e.target.value)} autoComplete="new-password" />
        <Input label="Repetir contraseña nueva" type="password" value={repetir} onChange={(e) => setRepetir(e.target.value)} autoComplete="new-password" />
      </div>
      <Aviso msg={msg} />
      <button type="submit" disabled={enviando} className={ambar + ' mt-4'}>
        {enviando ? 'Cambiando…' : 'Cambiar contraseña'}
      </button>
    </form>
  )
}

export default function Perfil() {
  const { usuario } = useAuth()
  if (!usuario) return null
  return (
    <main className="mx-auto max-w-2xl space-y-4 p-4">
      <h1 className="text-2xl font-bold">Mi perfil</h1>
      <Datos usuario={usuario} />
      <Clave />
    </main>
  )
}