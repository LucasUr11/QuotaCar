import { jsPDF } from 'jspdf'
import { money, textoCuota, pct } from './format'
import { parseNumero } from './finance'
import type { FormState, Simulacion, Sistema, TipoTasa } from '../types'

const SISTEMAS: Record<Sistema, string> = { fr: 'Francés (cuota fija)', di: 'Interés directo', al: 'Alemán (cuota decreciente)' }
const TASAS: Record<TipoTasa, string> = { tna: 'TNA', tea: 'TEA', tnm: 'mensual' }

/** Logo de la empresa: el mismo para todas las sucursales (archivo en la carpeta public). */
const LOGO_EMPRESA = '/logo.png'

type RGB = [number, number, number]
/** Color principal del PDF (títulos y encabezado de la tabla). Cambiarlo acá para usar el de la marca. */
const MARCA: RGB = [15, 23, 42]
const GRIS: RGB = [100, 116, 139]
const CAJA: RGB = [241, 245, 249]
const LINEA: RGB = [226, 232, 240]
const BLANCO: RGB = [255, 255, 255]

export type Logo = { data: string; formato: 'PNG' | 'JPEG'; w: number; h: number }

/** Carga una imagen de la carpeta public. Si falla, el PDF sale igual, sin logo. */
async function cargarLogo(src: string): Promise<Logo | null> {
  try {
    const res = await fetch(src)
    if (!res.ok) return null
    const blob = await res.blob()
    const data = await new Promise<string>((ok, mal) => {
      const lector = new FileReader()
      lector.onload = () => ok(String(lector.result))
      lector.onerror = () => mal(lector.error)
      lector.readAsDataURL(blob)
    })
    const dim = await new Promise<{ w: number; h: number }>((ok, mal) => {
      const img = new Image()
      img.onload = () => ok({ w: img.naturalWidth, h: img.naturalHeight })
      img.onerror = () => mal(new Error('Imagen inválida'))
      img.src = data
    })
    return { data, formato: data.startsWith('data:image/png') ? 'PNG' : 'JPEG', ...dim }
  } catch {
    return null
  }
}

export function crearPdf(f: FormState, r: Simulacion, fecha: Date, logo: Logo | null): jsPDF {
  const m = r.moneda
  const d = new jsPDF({ unit: 'mm', format: 'a4' })
  const L = 18
  const R = 192
  const ANCHO = R - L
  const s = f.sucursal
  let y = 16

  const texto = (t: string | string[], x: number, yy: number, opc?: { align: 'right' }) => d.text(t, x, yy, opc)
  const fuente = (estilo: 'normal' | 'bold', tam: number, color: RGB) => {
    d.setFont('helvetica', estilo).setFontSize(tam).setTextColor(...color)
  }
  const nuevaPaginaSi = (alto: number) => {
    if (y + alto > 280) {
      d.addPage()
      y = 20
    }
  }

  // --- Encabezado: logo a la izquierda, título y fecha a la derecha
  let altoCab = 16
  if (logo) {
    let alto = 20
    let ancho = (alto * logo.w) / logo.h
    if (ancho > 60) {
      ancho = 60
      alto = (ancho * logo.h) / logo.w
    }
    d.addImage(logo.data, logo.formato, L, y, ancho, alto)
    altoCab = alto
  } else {
    fuente('bold', 18, MARCA)
    texto(s?.nombre || f.conc || 'Presupuesto', L, y + 10)
  }
  fuente('bold', 15, MARCA)
  texto('Presupuesto de financiación', R, y + 8, { align: 'right' })
  fuente('normal', 10, GRIS)
  texto(fecha.toLocaleDateString('es-AR'), R, y + 14, { align: 'right' })
  y += Math.max(altoCab, 16) + 6
  d.setDrawColor(...LINEA).line(L, y, R, y)
  y += 6

  // --- Datos de la sucursal
  if (s && (s.nombre || s.direccion || s.telefono || s.horarios)) {
    const x0 = L + 5
    const xTel = L + 83
    const xHor = L + 121
    const horarios = s.horarios.split('\n').map((x) => x.trim()).filter(Boolean)
    fuente('normal', 9.5, MARCA)
    const lDir = s.direccion ? (d.splitTextToSize(s.direccion, 74) as string[]) : []
    const lTel = s.telefono ? (d.splitTextToSize(s.telefono, 34) as string[]) : []
    const lHor = horarios.flatMap((h) => d.splitTextToSize(h, R - 5 - xHor) as string[])
    const filas = Math.max(lDir.length, lTel.length, lHor.length)
    const alto = 6 + (s.nombre ? 7 : 0) + (filas ? 4.5 + filas * 4.6 : 0) + 4
    nuevaPaginaSi(alto)
    d.setFillColor(...CAJA).roundedRect(L, y, ANCHO, alto, 2, 2, 'F')
    let yy = y + 7
    if (s.nombre) {
      fuente('bold', 11, MARCA)
      texto(s.nombre, x0, yy)
      yy += 7
    }
    const columna = (rotulo: string, lineas: string[], x: number) => {
      if (!lineas.length) return
      fuente('bold', 7, GRIS)
      texto(rotulo, x, yy - 1)
      fuente('normal', 9.5, MARCA)
      texto(lineas, x, yy + 3.5)
    }
    columna('DIRECCIÓN', lDir, x0)
    columna('TELÉFONO', lTel, xTel)
    columna('HORARIOS', lHor, xHor)
    y += alto + 8
  }

  // --- Datos del presupuesto (dos columnas)
  const tasa = f.tipoTasa === 'tnm' ? `${f.tasa} % mensual` : `${f.tasa} % ${TASAS[f.tipoTasa]} (mensual: ${pct(r.r)})`
  const pares: [string, string][] = []
  if (f.cli) pares.push(['Cliente', f.cli])
  if (f.vend) pares.push(['Vendedor', f.vend])
  pares.push(['Vehículo', f.veh || '-'])
  pares.push(['Precio', money(r.precio, m)])
  if (r.efectivo) pares.push(['Anticipo en efectivo', money(r.efectivo, m)])
  if (r.usado) pares.push(['Vehículo usado', money(r.usado, m) + (f.usadoDesc ? ` (${f.usadoDesc})` : '')])
  pares.push(['Anticipo total', money(r.anticipo, m)])
  pares.push(['Saldo a financiar', money(r.saldo, m)])
  pares.push(['Sistema', SISTEMAS[f.sistema]])
  pares.push(['Tasa', tasa])
  if (f.monedaPrecio !== f.monedaCuota && r.fx) pares.push(['Cotización USD', '$ ' + new Intl.NumberFormat('es-AR').format(r.fx)])

  const xCol = [L, L + ANCHO / 2 + 4]
  const anchoCol = ANCHO / 2 - 6
  for (let i = 0; i < pares.length; i += 2) {
    const fila = pares.slice(i, i + 2)
    fuente('normal', 10.5, MARCA)
    const lineas = fila.map(([, v]) => d.splitTextToSize(v, anchoCol) as string[])
    const alto = 5 + Math.max(...lineas.map((l) => l.length)) * 5 + 3
    nuevaPaginaSi(alto)
    fila.forEach(([k], j) => {
      fuente('bold', 7.5, GRIS)
      texto(k.toUpperCase(), xCol[j]!, y)
      fuente(k === 'Saldo a financiar' ? 'bold' : 'normal', 10.5, MARCA)
      texto(lineas[j]!, xCol[j]!, y + 5)
    })
    y += alto
  }

  // --- Tabla de cuotas
  y += 4
  nuevaPaginaSi(9 + r.filas.length * 8)
  d.setFillColor(...MARCA).rect(L, y, ANCHO, 9, 'F')
  fuente('bold', 9.5, BLANCO)
  const X = [L + 5, L + 55, L + 118]
  ;['Cuotas', 'Valor de la cuota', 'Total financiado'].forEach((h, i) => texto(h, X[i]!, y + 6))
  y += 9
  r.filas.forEach((fila, i) => {
    nuevaPaginaSi(8)
    if (i % 2 === 1) d.setFillColor(...CAJA).rect(L, y, ANCHO, 8, 'F')
    fuente('normal', 10.5, MARCA)
    texto(String(fila.n), X[0]!, y + 5.5)
    fuente('bold', 10.5, MARCA)
    texto(textoCuota(fila, m), X[1]!, y + 5.5)
    fuente('normal', 10.5, MARCA)
    texto(money(fila.total, m), X[2]!, y + 5.5)
    y += 8
  })
  d.setDrawColor(...LINEA).line(L, y, R, y)

  // --- Aclaraciones
  const dias = Math.max(1, Math.round(parseNumero(f.validez)) || 1)
  y += 8
  nuevaPaginaSi(12)
  fuente('normal', 8.5, GRIS)
  texto(`Presupuesto válido por ${dias} día${dias > 1 ? 's' : ''}. Valores orientativos, sujetos a aprobación crediticia.`, L, y)
  texto('No incluye gastos de otorgamiento, sellados ni seguros.', L, y + 4.5)

  return d
}

export async function descargarPdf(f: FormState, r: Simulacion, fecha: Date = new Date()): Promise<void> {
  const logo = await cargarLogo(f.sucursal?.logo || LOGO_EMPRESA)
  crearPdf(f, r, fecha, logo).save(`presupuesto-${(f.cli || 'cliente').trim().replace(/[^\w-]+/g, '-')}.pdf`)
}