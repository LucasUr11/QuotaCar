import { useCallback, useState } from 'react'
import { traerDolarBlue } from '../lib/dolar'
import type { BlueInfo } from '../types'

const CLAVE = 'cf_blue'

function leerGuardado(): { venta: number; fecha: string } | null {
  try {
    const c = JSON.parse(localStorage.getItem(CLAVE) ?? 'null')
    return c && typeof c.venta === 'number' ? c : null
  } catch {
    return null
  }
}

export function useDolarBlue() {
  const [blue, setBlue] = useState<BlueInfo>(() => {
    const c = leerGuardado()
    return { estado: 'cargando', venta: c?.venta ?? null, fecha: c?.fecha ?? '' }
  })

  /** Trae el blue venta. Devuelve el valor, o null si falló (se conserva el último guardado). */
  const actualizar = useCallback(async (): Promise<number | null> => {
    setBlue((b) => ({ ...b, estado: 'cargando' }))
    try {
      const d = await traerDolarBlue()
      try { localStorage.setItem(CLAVE, JSON.stringify(d)) } catch { /* sin storage */ }
      setBlue({ estado: 'ok', venta: d.venta, fecha: d.fecha })
      return d.venta
    } catch {
      setBlue((b) => ({ ...b, estado: 'error' }))
      return null
    }
  }, [])

  return { blue, actualizar }
}
