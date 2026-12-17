import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listarPresupuestos } from '../data/presupuestos'
import { simular } from '../lib/finance'
import { descargarPdf } from '../lib/pdf'
import { money } from '../lib/format'
import { Input, Select } from '../components/Field'
import type { PresupuestoGuardado } from '../types'

const btn =
  'rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'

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
        (!q || `${p.cliente} ${p.vehiculo}`.toLowerCase().includes(q)),
    )
  }, [items, vendedor, busqueda])

  return (
    <main className="mx-auto max-w-5xl p-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Historial de presupuestos</h1>
        <button type="button" onClick={cargar} className={btn}>Actualizar</button>
      </div>

      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <Input 
          label="Buscar por cliente o vehículo" 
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

      {error && <p className="mb-3 text-sm text-orange-700 dark:text-orange-400">{error}</p>}
      {items === null && <p className="text-slate-500 dark:text-slate-400">Cargando…</p>}
      {items !== null && !error && filtrados.length === 0 && (
        <p className="text-slate-500 dark:text-slate-400">
          {items.length === 0 ? 'Todavía no hay presupuestos guardados.' : 'Ningún presupuesto coincide con el filtro.'}
        </p>
      )}

      <ul className="space-y-3">
        {filtrados.map((p) => (
          <li key={p.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold">{p.cliente || 'Sin cliente'}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">{p.vehiculo || 'Sin vehículo'}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {p.creadoEn ? p.creadoEn.toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : 'Guardando…'}
                  {p.vendedorNombre && ` · ${p.vendedorNombre}`}
                </p>
              </div>
              <div className="text-right text-sm">
                <p>Precio: <b>{money(p.precio, p.moneda)}</b></p>
                <p>Saldo financiado: <b>{money(p.saldo, p.moneda)}</b></p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className={btn} onClick={() => descargarPdf(p.form, simular(p.form), p.creadoEn ?? new Date())}>
                Descargar PDF
              </button>
              <button type="button" className={btn} onClick={() => navigate('/', { state: { base: p.form } })}>
                Usar como base
              </button>
            </div>
          </li>
        ))}
      </ul>
      
      {items !== null && items.length >= 100 && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Se muestran los 100 presupuestos más recientes.</p>
      )}
    </main>
  )
}