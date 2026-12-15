export interface DolarBlue {
  venta: number
  fecha: string
}

const URL_BLUE = 'https://dolarapi.com/v1/dolares/blue'

export async function traerDolarBlue(): Promise<DolarBlue> {
  const res = await fetch(URL_BLUE)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const d = (await res.json()) as { venta?: unknown; fechaActualizacion?: unknown }
  if (typeof d.venta !== 'number' || !(d.venta > 0)) throw new Error('Respuesta inesperada')
  return { venta: d.venta, fecha: typeof d.fechaActualizacion === 'string' ? d.fechaActualizacion : '' }
}
