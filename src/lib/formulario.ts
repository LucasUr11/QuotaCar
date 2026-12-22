import type { FormState, UsadoDetalle } from '../types'

export const USADO_VACIO: UsadoDetalle = {
  marca: '', modelo: '', version: '', anio: '', dominio: '', kmReal: '',
  color: '', combustible: '', estado: '', observaciones: '',
}

export const INICIAL: FormState = {
  conc: '', cli: '', vend: '', vendId: '', veh: '', precio: '', monedaPrecio: 'ARS',
  anticipoTipo: 'ef', efectivo: '', usadoDesc: '', usadoValor: '', usadoDetalle: USADO_VACIO, sucursal: null,
  monedaCuota: 'ARS', fx: '', sistema: 'di', tipoTasa: 'tna', tasa: '',
  plazos: [12, 24, 36], plazoExtra: '', validez: '3',
}


/** Lo que se conserva al limpiar el presupuesto para empezar el siguiente. */
export function limpiar(f: FormState): FormState {
  return { ...INICIAL, conc: f.conc, sucursal: f.sucursal, vend: f.vend, vendId: f.vendId, fx: f.fx }
}