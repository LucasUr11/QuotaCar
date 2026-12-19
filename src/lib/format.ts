import type { Fila, Moneda } from '../types'

export function money(x: number, moneda: Moneda): string {
  const n = new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: moneda === 'USD' ? 2 : 0,
    maximumFractionDigits: moneda === 'USD' ? 2 : 0,
  }).format(x)
  return (moneda === 'USD' ? 'US$ ' : '$ ') + n
}

export function textoCuota(fila: Fila, moneda: Moneda): string {
  const [a, b] = fila.cuotas
  return b === undefined ? money(a, moneda) : `${money(a, moneda)} a ${money(b, moneda)}`
}

export const pct = (x: number): string => (x * 100).toFixed(2).replace('.', ',') + ' %'

/** Agrega puntos de miles mientras se escribe. La coma es el separador decimal (máx. 2 decimales). */
export function formatearMiles(raw: string): string {
  const [ent = '', ...resto] = raw.replace(/[^\d,]/g, '').split(',')
  const miles = ent.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  if (resto.length === 0) return miles
  return (miles || '0') + ',' + resto.join('').slice(0, 2)
}

/** Número a texto con formato de entrada: 1415.5 -> "1.415,5" */
export const numeroAEntrada = (n: number): string => formatearMiles(String(n).replace('.', ','))
