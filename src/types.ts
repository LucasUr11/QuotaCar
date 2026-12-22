export type Moneda = 'ARS' | 'USD'
export type Sistema = 'fr' | 'di' | 'al'
export type TipoTasa = 'tna' | 'tea' | 'tnm'
export type AnticipoTipo = 'ef' | 'us' | 'ambos'

export interface Sucursal {
  id: string
  nombre: string
  direccion: string
  telefono: string
  horarios: string
  logo: string
}

export interface FormState {
  conc: string
  cli: string
  vend: string
  veh: string
  precio: string
  monedaPrecio: Moneda
  anticipoTipo: AnticipoTipo
  efectivo: string
  usadoDesc: string
  usadoValor: string
  usadoDetalle: UsadoDetalle
  sucursal: Sucursal | null
  monedaCuota: Moneda
  fx: string
  sistema: Sistema
  tipoTasa: TipoTasa
  tasa: string
  plazos: number[]
  plazoExtra: string
  validez: string
  vendId: string
}

export interface Fila {
  n: number
  cuotas: number[]
  total: number
  interes: number
}

export interface Simulacion {
  moneda: Moneda
  fx: number
  r: number
  aviso: string
  filas: Fila[]
  precio: number
  anticipo: number
  efectivo: number
  usado: number
  saldo: number
}

export interface BlueInfo {
  estado: 'cargando' | 'ok' | 'error'
  venta: number | null
  fecha: string
}

export interface PresupuestoGuardado {
  id: string
  creadoEn: Date | null
  vendedorId: string
  vendedorNombre: string
  concesionaria: string
  cliente: string
  vehiculo: string
  moneda: Moneda
  precio: number
  anticipo: number
  saldo: number
  resultado: Simulacion | null
  form: FormState
}

export interface UsadoDetalle {
  marca: string
  modelo: string
  version: string
  anio: string
  dominio: string
  kmReal: string
  color: string
  combustible: string
  estado: string
  observaciones: string
}

export type Rol = 'admin' | 'vendedor'

export interface Usuario {
  uid: string
  nombre: string
  apellido: string
  rol: Rol
  activo: boolean
  foto: string
  sucursalId: string
}