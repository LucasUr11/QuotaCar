import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Formulario from '../components/Formulario'
import Resultado from '../components/Resultado'
import { simular } from '../lib/finance'
import { descargarPdf } from '../lib/pdf'
import { numeroAEntrada } from '../lib/format'
import { INICIAL, limpiar } from '../lib/formulario'
import { guardarPresupuesto } from '../data/presupuestos'
import { useDolarBlue } from '../hooks/useDolarBlue'
import { useAuth } from '../context/AuthContext'
import { nombreCompleto } from '../data/usuarios'
import type { FormState } from '../types'
import { useSucursales } from '../hooks/useSucursales'

function leerPerfil(): Partial<FormState> {
  try { return JSON.parse(localStorage.getItem('cf_perfil') ?? 'null') || {} } catch { return {} }
}

export default function Calculadora() {
  const location = useLocation()
  const [form, setForm] = useState<FormState>(() => ({ ...INICIAL, ...leerPerfil() }))
  const [msg, setMsg] = useState<{ ok: boolean; texto: string } | null>(null)
  const [guardando, setGuardando] = useState(false)
  const set = (p: Partial<FormState>) => setForm((f) => ({ ...f, ...p }))
  const r = useMemo(() => simular(form), [form])
  const { blue, actualizar } = useDolarBlue()
  const { usuario } = useAuth()
  const sucursales = useSucursales()

  const actualizarBlue = async () => {
    const v = await actualizar()
    if (v) set({ fx: numeroAEntrada(v) })
  }

  // Al abrir: trae el blue y, si la cotización está vacía, la completa.
  useEffect(() => {
    void actualizar().then((v) => {
      if (v) setForm((f) => (f.fx ? f : { ...f, fx: numeroAEntrada(v) }))
    })
  }, [actualizar])

  // "Usar como base" desde el historial: carga ese presupuesto, con el vendedor actual y el dólar del día.
  useEffect(() => {
    const base = (location.state as { base?: FormState } | null)?.base
    
    if (!base) return
    
    const suc = sucursales.find((s) => s.id === base.sucursal?.id) ?? null
    
    setForm((f) => ({
      ...INICIAL, ...base,
      sucursal: suc, conc: suc?.nombre ?? (f.conc || base.conc), vend: f.vend, vendId: f.vendId,
      fx: blue.venta ? numeroAEntrada(blue.venta) : '',
    }))
    
    setForm((f) => ({
      ...INICIAL, ...base,
      conc: f.conc || base.conc, vend: f.vend, vendId: f.vendId,
      fx: blue.venta ? numeroAEntrada(blue.venta) : '',
    }))
    
    setMsg(null)
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!sucursales.length || form.sucursal) return
    let guardada = ''
    try { guardada = localStorage.getItem('cf_sucursal') ?? '' } catch { /* Sin storage */ }
    const elegida =
      sucursales.find((s) => s.id === (usuario?.sucursalId || guardada)) ??
      (sucursales.length === 1 ? sucursales[0] : undefined)
    if (elegida) set({ sucursal: elegida, conc: elegida.nombre })
  }, [sucursales, usuario, form.sucursal])

  useEffect(() => {
    if (!form.sucursal) return
    try { localStorage.setItem('cf_sucursal', form.sucursal.id) } catch { /* sin storage */ }
  }, [form.sucursal])

  // Si el vendedor recordado ya no está en la lista, se descarta.
  // El vendedor es quien tiene la sesión iniciada.
  useEffect(() => {
    if (usuario) set({ vendId: usuario.uid, vend: nombreCompleto(usuario) })
  }, [usuario])

  useEffect(() => {
    try {
      localStorage.setItem('cf_perfil', JSON.stringify({ conc: form.conc }))
    } catch { /* sin storage */ }
  }, [form.conc])

  const generar = async () => {
    if (!r.precio) return setMsg({ ok: false, texto: 'Cargá el precio del vehículo para generar el PDF.' })
    setMsg(null)
    setGuardando(true)
    try {
      await guardarPresupuesto(form, r)
    } catch (e) {
      console.error('No se pudo guardar el presupuesto', e)
      descargarPdf(form, r)
      setGuardando(false)
      setMsg({ ok: false, texto: 'El PDF se descargó, pero no se pudo guardar en el historial. El formulario se conservó para que puedas reintentar.' })
      return
    }
    await descargarPdf(form, r)
    setForm(limpiar(form))
    setGuardando(false)
    setMsg({ ok: true, texto: 'Presupuesto guardado en el historial y PDF descargado.' })
  }

  return (
    // Se mantiene montada (solo oculta) para no perder lo cargado al ir al historial.
    <main hidden={location.pathname !== '/'} className="mx-auto max-w-5xl p-3 sm:p-4">
      <h1 className="text-xl font-bold sm:text-2xl">Calculadora de financiación</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">Elegí las opciones que mejor se adapten a cada cliente. El resultado se actualiza solo.</p>

      <Formulario
        form={form}
        set={set}
        blue={blue}
        onActualizarBlue={actualizarBlue}
        onUsarBlue={(v) => set({ fx: numeroAEntrada(v) })}
        sucursales={sucursales}
      />

      <Resultado r={r} />

      {msg && (
        <p className={'mt-2 text-sm ' + (msg.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-orange-700 dark:text-orange-400')}>
          {msg.texto}
        </p>
      )}

      <button
        onClick={generar} disabled={guardando}
        className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-3 rounded-2xl bg-acento px-5 py-3.5 text-center text-base font-bold text-marca-navy shadow-[0_10px_24px_-10px_rgba(245,158,11,0.75)] ring-1 ring-inset ring-amber-300/60 transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-400 hover:shadow-[0_14px_28px_-12px_rgba(245,158,11,0.9)] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60 disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none disabled:hover:translate-y-0 sm:w-auto sm:px-6"
      >
        {guardando ? (
          <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-80" d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
          </svg>
        ) : (
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 3v12m0 0 5-5m-5 5-5-5M5 21h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
        <span>{guardando ? 'Guardando…' : 'Guardar y descargar PDF'}</span>
      </button>

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Valores orientativos, sujetos a aprobación crediticia. No incluyen gastos de otorgamiento, sellados ni seguros.
      </p>
    </main>
  )
}