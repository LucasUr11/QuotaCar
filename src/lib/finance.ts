import type { FormState, Moneda, Simulacion, Sistema, TipoTasa } from '../types'

export function parseNumero(entrada: unknown): number {
  let s = String(entrada ?? '').trim()
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '')
  const v = parseFloat(s)
  return Number.isFinite(v) ? v : 0
}

export function tasaMensual(tipo: TipoTasa, pct: number): number {
  const v = pct / 100
  if (tipo === 'tna') return v / 12
  if (tipo === 'tea') return (1 + v) ** (1 / 12) - 1
  return v
}

export function convertir(monto: number, de: Moneda, a: Moneda, fx: number): number {
  if (de === a || !fx) return monto
  return de === 'ARS' ? monto / fx : monto * fx
}

function calcularPlazo(saldo: number, r: number, sistema: Sistema, n: number): { cuotas: number[]; total: number } {
  if (sistema === 'fr') {
    const q = r ? (saldo * r) / (1 - (1 + r) ** -n) : saldo / n
    return { cuotas: [q], total: q * n }
  }
  if (sistema === 'di') {
    const q = (saldo + saldo * r * n) / n
    return { cuotas: [q], total: q * n }
  }
  const a = saldo / n
  return { cuotas: [a + saldo * r, a * (1 + r)], total: saldo + (saldo * r * (n + 1)) / 2 }
}

export function simular(f: FormState): Simulacion {
  const { monedaPrecio: mp, monedaCuota: mc } = f
  const fx = parseNumero(f.fx)
  const precio = parseNumero(f.precio)
  const efectivo = f.anticipoTipo !== 'us' ? parseNumero(f.efectivo) : 0
  const usado = f.anticipoTipo !== 'ef' ? parseNumero(f.usadoValor) : 0
  const anticipo = efectivo + usado
  const saldo = Math.max(0, precio - anticipo)
  const r = tasaMensual(f.tipoTasa, parseNumero(f.tasa))
  const c = (x: number) => convertir(x, mp, mc, fx)

  let aviso = ''
  if (mp !== mc && !fx) aviso = 'Cargá la cotización del dólar para convertir entre monedas.'
  if (anticipo > precio) aviso = 'El anticipo supera el precio del vehículo.'

  const extra = Math.round(parseNumero(f.plazoExtra))
  const plazos = [...new Set([...f.plazos, ...(extra > 0 && extra <= 360 ? [extra] : [])])].sort((a, b) => a - b)
  const filas = plazos.map((n) => {
    const { cuotas, total } = calcularPlazo(saldo, r, f.sistema, n)
    return { n, cuotas: cuotas.map(c), total: c(total), interes: c(total - saldo) }
  })

  return { moneda: mc, fx, r, aviso, filas, precio: c(precio), anticipo: c(anticipo), efectivo: c(efectivo), usado: c(usado), saldo: c(saldo) }
}
