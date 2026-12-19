import { jsPDF } from 'jspdf'
import { money, textoCuota, pct } from './format'
import { parseNumero } from './finance'
import type { FormState, Simulacion, Sistema, TipoTasa } from '../types'

const SISTEMAS: Record<Sistema, string> = { fr: 'Francés (cuota fija)', di: 'Interés directo', al: 'Alemán (cuota decreciente)' }
const TASAS: Record<TipoTasa, string> = { tna: 'TNA', tea: 'TEA', tnm: 'mensual' }

export function descargarPdf(f: FormState, r: Simulacion, fecha: Date = new Date()): void {
  const m = r.moneda
  const d = new jsPDF({ unit: 'mm', format: 'a4' })
  const L = 18, R = 192
  let y = 20

  d.setFont('helvetica', 'bold').setFontSize(18)
  d.text(f.conc || 'Presupuesto de financiación', L, y)
  y += 8
  d.setFont('helvetica', 'normal').setFontSize(11).setTextColor(90)
  d.text('Presupuesto de financiación - ' + fecha.toLocaleDateString('es-AR'), L, y)
  y += 4
  d.setDrawColor(200).line(L, y, R, y)
  y += 9
  d.setTextColor(20)

  const kv = (k: string, v: string | number) => {
    d.setFont('helvetica', 'bold').text(k, L, y)
    d.setFont('helvetica', 'normal').text(String(v), L + 52, y)
    y += 7
  }
  if (f.cli) kv('Cliente:', f.cli)
  if (f.vend) kv('Vendedor:', f.vend)
  kv('Vehículo:', f.veh || '-')
  kv('Precio:', money(r.precio, m))
  if (r.efectivo) kv('Anticipo en efectivo:', money(r.efectivo, m))
  if (r.usado) kv('Vehículo usado:', money(r.usado, m) + (f.usadoDesc ? ` (${f.usadoDesc})` : ''))
  kv('Anticipo total:', money(r.anticipo, m))
  kv('Saldo a financiar:', money(r.saldo, m))
  kv('Sistema:', SISTEMAS[f.sistema])
  kv('Tasa:', f.tipoTasa === 'tnm' ? `${f.tasa} % mensual` : `${f.tasa} % ${TASAS[f.tipoTasa]} (mensual: ${pct(r.r)})`)
  if (f.monedaPrecio !== f.monedaCuota && r.fx) kv('Cotización USD:', '$ ' + new Intl.NumberFormat('es-AR').format(r.fx))

  y += 4
  const X = [L, 60, 125]
  d.setFont('helvetica', 'bold')
  ;['Cuotas', 'Valor de la cuota', 'Total financiado'].forEach((h, i) => d.text(h, X[i], y))
  y += 2
  d.line(L, y, R, y)
  y += 7
  d.setFont('helvetica', 'normal')
  r.filas.forEach((fila) => {
    if (y > 270) { d.addPage(); y = 20 }
    ;[String(fila.n), textoCuota(fila, m), money(fila.total, m)].forEach((t, i) => d.text(t, X[i], y))
    y += 7
  })

  const dias = Math.max(1, Math.round(parseNumero(f.validez)) || 1)
  y += 6
  d.setFontSize(9).setTextColor(100)
  d.text(`Presupuesto válido por ${dias} día${dias > 1 ? 's' : ''}. Valores orientativos, sujetos a aprobación crediticia.`, L, y)
  d.text('No incluye gastos de otorgamiento, sellados ni seguros.', L, y + 5)

  d.save(`presupuesto-${(f.cli || 'cliente').trim().replace(/[^\w-]+/g, '-')}.pdf`)
}
