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
import { useEmpleados } from '../hooks/useEmpleados'
import type { FormState } from '../types'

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
  const empleados = useEmpleados()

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
    setForm((f) => ({
      ...INICIAL, ...base,
      conc: f.conc || base.conc, vend: f.vend, vendId: f.vendId,
      fx: blue.venta ? numeroAEntrada(blue.venta) : '',
    }))
    setMsg(null)
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps

  // Si el vendedor recordado ya no está en la lista, se descarta.
  useEffect(() => {
    if (!empleados.length) return
    const valido = empleados.some((e) => e.id === form.vendId)
    if (!valido && (form.vendId || form.vend)) set({ vendId: '', vend: '' })
  }, [empleados, form.vendId, form.vend])

  useEffect(() => {
    try {
      localStorage.setItem('cf_perfil', JSON.stringify({ conc: form.conc, vend: form.vend, vendId: form.vendId }))
    } catch { /* sin storage */ }
  }, [form.conc, form.vend, form.vendId])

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
    descargarPdf(form, r)
    setForm(limpiar(form))
    setGuardando(false)
    setMsg({ ok: true, texto: 'Presupuesto guardado en el historial y PDF descargado.' })
  }

  return (
    // Se mantiene montada (solo oculta) para no perder lo cargado al ir al historial.
    <main hidden={location.pathname !== '/'} className="mx-auto max-w-5xl p-4">
      <h1 className="text-2xl font-bold">Calculadora de financiación</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">Elegí las opciones que mejor se adapten a cada cliente. El resultado se actualiza solo.</p>
      
      <Formulario 
        form={form} 
        set={set} 
        blue={blue} 
        onActualizarBlue={actualizarBlue} 
        onUsarBlue={(v) => set({ fx: numeroAEntrada(v) })} 
        empleados={empleados} 
      />

      <Resultado r={r} />
      
      {msg && (
        <p className={'mt-2 text-sm ' + (msg.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-orange-700 dark:text-orange-400')}>
          {msg.texto}
        </p>
      )}
      
      <button
        onClick={generar} disabled={guardando}
        className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {guardando ? 'Guardando…' : 'Guardar y descargar PDF'}
      </button>
      
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Valores orientativos, sujetos a aprobación crediticia. No incluyen gastos de otorgamiento, sellados ni seguros.
      </p>
    </main>
  )
}