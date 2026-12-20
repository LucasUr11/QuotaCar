import { money, textoCuota, pct } from '../lib/format'
import type { Simulacion } from '../types'

export default function Resultado({ r }: { r: Simulacion }) {
  
  const m = r.moneda
  const cajas: [string, string][] = [
    ['Precio', money(r.precio, m)],
    ['Anticipo', money(r.anticipo, m)],
    ['Saldo a financiar', money(r.saldo, m)],
    ['Tasa mensual', pct(r.r)],
  ]
  
  return (
    <>
      <div className="my-4 grid gap-3 min-[380px]:grid-cols-2 md:grid-cols-4">
        {cajas.map(([k, v], i) => (
          <div 
            key={k} 
            className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
          >
            <small className="block text-xs text-slate-500 dark:text-slate-400">{k}</small>
            <b className={'text-lg ' + (i === 2 ? 'text-teal-700 dark:text-marca-verde' : '')}>{v}</b>
          </div>
        ))}
      </div>

      {r.aviso && <p className="mb-2 text-sm text-orange-700 dark:text-orange-400">{r.aviso}</p>}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full whitespace-nowrap text-right">
          
          <thead className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <tr className="border-b border-slate-200 dark:border-slate-800">
              <th className="p-3 text-left">Cuotas</th>
              <th className="p-3">Valor de la cuota</th>
              <th className="p-3">Total financiado</th>
              <th className="p-3">Interés total</th>
            </tr>
          </thead>
          
          <tbody>
            {r.filas.map((f) => (
              <tr key={f.n} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                <td className="p-3 text-left">{f.n}</td>
                <td className="p-3 font-bold">{textoCuota(f, m)}</td>
                <td className="p-3">{money(f.total, m)}</td>
                <td className="p-3">{money(f.interes, m)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
