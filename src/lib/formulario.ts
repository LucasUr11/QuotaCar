import type { FormState } from '../types'

export const INICIAL: FormState = {
  conc: '', cli: '', vend: '', vendId: '', veh: '', precio: '', monedaPrecio: 'ARS',
  anticipoTipo: 'ef', efectivo: '', usadoDesc: '', usadoValor: '',
  monedaCuota: 'ARS', fx: '', sistema: 'fr', tipoTasa: 'tna', tasa: '',
  plazos: [12, 24, 36], plazoExtra: '', validez: '3',
}

/** Lo que se conserva al limpiar el presupuesto para empezar el siguiente. */
export function limpiar(f: FormState): FormState {
  return { ...INICIAL, conc: f.conc, vend: f.vend, vendId: f.vendId, fx: f.fx }
}