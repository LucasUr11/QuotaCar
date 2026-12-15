import type { Fila, Moneda } from '../types'

export function money(x: number, moneda: Moneda): string {
  const n = new Intl.NumberFormat('es-AR', { maximumFractionDigits: moneda === 'USD' ? 2 : 0 }).format(x)
  return (moneda === 'USD' ? 'US$ ' : '$ ') + n
}

export function textoCuota(fila: Fila, moneda: Moneda): string {
  const [a, b] = fila.cuotas
  return b === undefined ? money(a, moneda) : `${money(a, moneda)} a ${money(b, moneda)}`
}

export const pct = (x: number): string => (x * 100).toFixed(2).replace('.', ',') + ' %'
