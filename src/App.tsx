import { useEffect, useMemo, useState } from 'react'
import Formulario from './components/Formulario'
import Resultado from './components/Resultado'
import { simular } from './lib/finance'
import { descargarPdf } from './lib/pdf'
import { numeroAEntrada } from './lib/format'
import { useDolarBlue } from './hooks/useDolarBlue'
import type { FormState } from './types'
import { useEmpleados } from './hooks/useEmpleados'

const INICIAL: FormState = {
  conc: '', cli: '', vend: '', veh: '', precio: '', monedaPrecio: 'ARS',
  anticipoTipo: 'ef', efectivo: '', usadoDesc: '', usadoValor: '',
  monedaCuota: 'ARS', fx: '', sistema: 'fr', tipoTasa: 'tna', tasa: '',
  plazos: [12, 24, 36], plazoExtra: '', validez: '3',
}

function leerPerfil(): Partial<FormState> {
  try { return JSON.parse(localStorage.getItem('cf_perfil') ?? 'null') || {} } catch { return {} }
}

export default function App() {
  const [form, setForm] = useState(() => ({ ...INICIAL, ...leerPerfil() }))
  const [error, setError] = useState('')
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

  useEffect(() => {
    try { localStorage.setItem('cf_perfil', JSON.stringify({ conc: form.conc, vend: form.vend })) } catch { /* sin storage */ }
  }, [form.conc, form.vend])

  const pdf = () => {
    if (!r.precio) return setError('Cargá el precio del vehículo para generar el PDF.')
    setError('')
    descargarPdf(form, r)
  }

  return (
    <main className="mx-auto max-w-5xl p-4">
      <h1 className="text-2xl font-bold">Calculadora de financiación</h1>
      <p className="mb-4 text-slate-500 dark:text-slate-400">Elegí las opciones que mejor se adapten a cada cliente. El resultado se actualiza solo.</p>
      <Formulario form={form} set={set} blue={blue} onActualizarBlue={actualizarBlue} empleados={empleados} onUsarBlue={(v) => set({ fx: numeroAEntrada(v) })} />
      <Resultado r={r} />
      {error && <p className="mt-2 text-sm text-orange-700 dark:text-orange-400">{error}</p>}
      <button onClick={pdf} className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-bold text-white hover:bg-blue-700">
        Descargar presupuesto en PDF
      </button>
      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        Valores orientativos, sujetos a aprobación crediticia. No incluyen gastos de otorgamiento, sellados ni seguros.
      </p>
    </main>
  )
}
