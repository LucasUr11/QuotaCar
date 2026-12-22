import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listarPresupuestos } from '../data/presupuestos'
import { simular } from '../lib/finance'
import { descargarPdf } from '../lib/pdf'
import { money } from '../lib/format'
import { Input, Select } from '../components/Field'
import type { PresupuestoGuardado } from '../types'
import DetallePresupuesto from '../components/DetallePresupuesto'

const btn =
  'cursor-pointer select-none rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-400 hover:bg-amber-50 hover:text-marca-navy hover:shadow-md active:translate-y-0 active:scale-[0.97] active:bg-amber-100 active:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-500/70 dark:hover:bg-slate-700 dark:hover:text-white dark:active:bg-slate-600'

export default function Historial() {
  const [items, setItems] = useState<PresupuestoGuardado[] | null>(null)
  const [error, setError] = useState('')
  const [vendedor, setVendedor] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const navigate = useNavigate()

  const cargar = () => {
    setItems(null)
    setError('')
    listarPresupuestos()
      .then(setItems)
      .catch((e) => {
        console.error('No se pudo cargar el historial', e)
        setError('No se pudo cargar el historial.')
        setItems([])
      })
  }
  useEffect(cargar, [])

  const vendedores = useMemo(
    () => [...new Set((items ?? []).map((p) => p.vendedorNombre).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es')),
    [items],
  )

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return (items ?? []).filter(
      (p) =>
        (!vendedor || p.vendedorNombre === vendedor) &&
        (!q || `${p.cliente} ${p.vehiculo} ${p.form.usadoDetalle.dominio} ${p.form.usadoDetalle.marca} ${p.form.usadoDetalle.modelo}`.toLowerCase().includes(q)),
    )
  }, [items, vendedor, busqueda])

  return (
    <main className="mx-auto max-w-5xl p-3 sm:p-4">
      <div className="mb-5 flex flex-col items-stretch justify-between gap-3 rounded-[1.75rem] bg-marca-navy px-4 py-5 text-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.65)] sm:flex-row sm:items-center sm:px-5">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">Presupuestos</p>
          <h1 className="text-2xl font-bold">Historial</h1>
        </div>
        <button
          type="button"
          onClick={cargar}
          className="cursor-pointer select-none rounded-xl bg-acento px-4 py-2.5 text-sm font-bold text-marca-navy shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-amber-300 hover:shadow-md active:translate-y-0 active:scale-[0.97] active:bg-amber-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-marca-navy"
        >
          Actualizar
        </button>
      </div>

      <section className="mb-5 rounded-[1.75rem] border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] dark:border-slate-800 dark:bg-slate-900">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Buscar por cliente, vehículo o dominio"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />

          <Select
            label="Vendedor"
            value={vendedor}
            onChange={(e) => setVendedor(e.target.value)}
          >
            <option value="">Todos</option>
            {vendedores.map((v) => (
              <option key={v} value={v}>{v}</option>
            ))}
          </Select>
        </div>
      </section>

      {error && <p className="mb-3 text-sm text-orange-700 dark:text-orange-400">{error}</p>}
      {items === null && <p className="text-slate-500 dark:text-slate-400">Cargando…</p>}
      {items !== null && !error && filtrados.length === 0 && (
        <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-white/60 px-5 py-10 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-400">
          {items.length === 0 ? 'Todavía no hay presupuestos guardados.' : 'Ningún presupuesto coincide con el filtro.'}
        </div>
      )}

      <ul className="space-y-4">
        {filtrados.map((p) => (
          <li key={p.id} className="overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] transition-all duration-300 hover:-translate-y-1 hover:border-amber-300/80 hover:bg-slate-50 hover:shadow-[0_24px_60px_-28px_rgba(15,23,42,0.48)] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-amber-500/50 dark:hover:bg-slate-800/95">

            <div className="flex flex-wrap items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="text-lg font-bold text-marca-navy dark:text-white">{p.cliente || 'Sin cliente'}</p>
                {p.form.usadoDetalle.dominio && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Usado: {[p.form.usadoDetalle.marca, p.form.usadoDetalle.modelo].filter(Boolean).join(' ')} · {p.form.usadoDetalle.dominio}
                  </p>
                )}
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  {p.creadoEn ? p.creadoEn.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : 'Guardando…'}
                  {p.vendedorNombre && ` · ${p.vendedorNombre}`}
                </p>
              </div>

              <div className="grid w-full gap-1 rounded-2xl bg-slate-50 px-4 py-3 text-left text-sm sm:w-auto sm:min-w-52 sm:text-right dark:bg-slate-950/60">
                <p className="text-slate-500 dark:text-slate-400">Precio: <b className="text-marca-navy dark:text-white">{money(p.precio, p.moneda)}</b></p>
                <p className="text-slate-500 dark:text-slate-400">Saldo financiado: <b className="text-marca-navy dark:text-white">{money(p.saldo, p.moneda)}</b></p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-slate-100 px-5 py-4 dark:border-slate-800">
              <button 
                type="button" 
                className={btn} 
                onClick={() => void descargarPdf(p.form, p.resultado ?? simular(p.form), p.creadoEn ?? new Date())}>
                Descargar PDF
              </button>
              <button type="button" className={btn + ' bg-acento/10 border-acento/30 text-amber-900 dark:text-amber-300'} onClick={() => navigate('/', { state: { base: p.form } })}>
                Usar como base
              </button>
            </div>

            <details className="group border-t border-slate-200 dark:border-slate-800">
              <summary className="cursor-pointer list-none px-5 py-4 text-sm font-bold text-marca-navy transition-colors hover:bg-slate-50 hover:text-amber-700 active:bg-amber-50 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-amber-300">
                <span className="inline-flex w-full items-center justify-between">
                  Ver detalle
                  <span className="ml-3 text-lg text-slate-400 transition-transform duration-200 group-open:rotate-45" aria-hidden="true">+</span>
                </span>
              </summary>
              <div className="border-t border-slate-100 px-5 pb-5 pt-4 dark:border-slate-800">
                <DetallePresupuesto p={p} />
              </div>
            </details>
          </li>
        ))}
      </ul>

      {items !== null && items.length >= 100 && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Se muestran los 100 presupuestos más recientes.</p>
      )}
    </main>
  )
}