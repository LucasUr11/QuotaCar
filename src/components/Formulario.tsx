import Card from './Card'
import { Input, InputNumero, Select } from './Field'
import { money } from '../lib/format'
import type { ChangeEvent } from 'react'
import { useState } from 'react'
import ModalUsado from './ModalUsado'
import type { BlueInfo, FormState, Sucursal } from '../types'

const PLAZOS = [6, 12, 18, 24, 36, 48, 60]

interface Props {
  form: FormState
  set: (p: Partial<FormState>) => void
  blue: BlueInfo
  onActualizarBlue: () => void
  onUsarBlue: (venta: number) => void
  sucursales: Sucursal[],
}

function textoBlue(b: BlueInfo): string {
  const cuando = b.fecha ? new Date(b.fecha).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' }) : ''
  const sufijo = cuando ? ` (${cuando})` : ''
  if (b.estado === 'cargando') return 'Buscando dólar blue venta…'
  if (b.estado === 'ok') return `Blue venta: ${money(b.venta ?? 0, 'ARS')}${sufijo ? ' - actualizado' + sufijo.replace('(', '').replace(')', '') : ''}`
  if (b.venta) return `No se pudo actualizar. Último valor guardado: ${money(b.venta, 'ARS')}${sufijo}`
  return 'No se pudo traer el dólar blue. Cargalo a mano.'
}

export default function Formulario({ form, set, blue, onActualizarBlue, onUsarBlue, sucursales }: Props) {

  const [modalUsado, setModalUsado] = useState(false)
  const tieneDetalle = Object.values(form.usadoDetalle).some(Boolean)

  const on = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    set({ [e.target.name]: e.target.value } as Partial<FormState>)
  const togglePlazo = (n: number) =>
    set({ plazos: form.plazos.includes(n) ? form.plazos.filter((p) => p !== n) : [...form.plazos, n] })
  const monedas = (
    <>
      <option value="ARS">Pesos (ARS)</option>
      <option value="USD">Dólares (USD)</option>
    </>
  )

  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <Card titulo="Presupuesto">
        {sucursales.length > 0 ? (
          <Select
            label="Sucursal"
            value={form.sucursal?.id ?? ''}
            onChange={(e) => {
              const s = sucursales.find((x) => x.id === e.target.value) ?? null
              set({ sucursal: s, conc: s?.nombre ?? '' })
            }}
          >
            <option value="">Elegí una sucursal</option>
            {sucursales.map((s) => (
              <option key={s.id} value={s.id}>{s.nombre}</option>
            ))}
          </Select>
        ) : (
          <Input label="Concesionaria" name="conc" value={form.conc} onChange={on} placeholder="Nombre que sale en el PDF" />
        )}

        <Input
          label="Cliente"
          name="cli"
          value={form.cli}
          onChange={on}
        />

        <Input label="Vendedor" value={form.vend} readOnly />

        <Input
          label="Vehículo a llevar"
          name="veh"
          value={form.veh}
          onChange={on}
          placeholder="Ej: Toyota Hilux SRV 2024"
        />

        <div className="grid gap-3 min-[380px]:grid-cols-2">
          <InputNumero
            label="Precio"
            name="precio"
            value={form.precio}
            onChange={on}
          />
          <Select
            label="Moneda del precio"
            name="monedaPrecio"
            value={form.monedaPrecio}
            onChange={on}
          >
            {monedas}
          </Select>
        </div>
      </Card>

      <Card titulo="Anticipo">
        <Select
          label="Cómo entrega el cliente"
          name="anticipoTipo"
          value={form.anticipoTipo}
          onChange={on}
        >
          <option value="ef">Efectivo</option>
          <option value="us">Vehículo usado</option>
          <option value="ambos">Efectivo + vehículo usado</option>
        </Select>
        {form.anticipoTipo !== 'us' && (
          <InputNumero
            label="Efectivo (en la moneda del precio)"
            name="efectivo"
            value={form.efectivo}
            onChange={on}
          />
        )}

        {form.anticipoTipo !== 'ef' && (
          <>
            <Input label="Vehículo usado (como figura en el presupuesto)" name="usadoDesc" value={form.usadoDesc} onChange={on} placeholder="Ej: Volkswagen Gol 1.6" />
            <InputNumero label="Valor tomado (en la moneda del precio)" name="usadoValor" value={form.usadoValor} onChange={on} />
            <button
              type="button" onClick={() => setModalUsado(true)}
              className="mt-3 cursor-pointer rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {tieneDetalle ? 'Editar datos internos del usado' : 'Cargar datos internos del usado'}
            </button>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {tieneDetalle ? 'Datos cargados. ' : ''}Año, dominio, kilometraje y observaciones: no salen en el PDF.
            </p>
          </>
        )}

        <Select
          label="Moneda de las cuotas"
          name="monedaCuota"
          value={form.monedaCuota}
          onChange={on}
        >
          {monedas}
        </Select>

        <InputNumero
          label="Cotización del dólar de referencia (pesos por USD)"
          name="fx" value={form.fx} onChange={on} placeholder="Ej: 1.400"
          hint="Editala a mano (coma para decimales) o traé el dólar blue venta."
        />

        <div className="mt-4 rounded-2xl bg-slate-100/80 p-3 text-xs text-slate-500 dark:bg-slate-950/60 dark:text-slate-400">
          <p className="mb-2 leading-relaxed">{textoBlue(blue)}</p>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onActualizarBlue}
              disabled={blue.estado === 'cargando'}
              className="cursor-pointer rounded-xl bg-white px-3 py-2 font-semibold text-slate-700 shadow-sm ring-1 ring-slate-200 transition hover:-translate-y-px hover:text-marca-navy disabled:cursor-not-allowed disabled:opacity-50 dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
            >
              {blue.estado === 'error' ? 'Reintentar' : 'Actualizar blue'}
            </button>
            {blue.estado === 'error' && blue.venta !== null && (
              <button
                type="button"
                onClick={() => onUsarBlue(blue.venta as number)}
                className="cursor-pointer rounded-xl bg-acento/15 px-3 py-2 font-semibold text-amber-800 transition hover:bg-acento/25 dark:text-amber-300"
              >
                Usar último guardado
              </button>
            )}
          </div>
        </div>
      </Card>

      <Card titulo="Financiación">
        <Select
          label="Sistema de cuotas"
          name="sistema"
          value={form.sistema}
          onChange={on}
        >
          <option value="fr">Francés (cuota fija)</option>
          <option value="di">Interés directo (cuota fija simple)</option>
          <option value="al">Alemán (cuota decreciente)</option>
        </Select>

        <div className="grid gap-3 min-[380px]:grid-cols-2">
          <Select
            label="Tipo de tasa"
            name="tipoTasa"
            value={form.tipoTasa}
            onChange={on}
          >
            <option value="tna">TNA (anual nominal)</option>
            <option value="tea">TEA (anual efectiva)</option>
            <option value="tnm">Mensual</option>
          </Select>

          <Input
            label="Tasa (%)"
            name="tasa"
            value={form.tasa}
            onChange={on}
            inputMode="decimal"
          />
        </div>

        <p className="mb-2 mt-5 text-sm font-semibold text-slate-600 dark:text-slate-300">Plazos a mostrar (cuotas)</p>

        <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-50 p-3 dark:bg-slate-950/50">
          {PLAZOS.map((n) => (
            <label key={n} className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium shadow-sm transition has-checked:border-amber-300 has-checked:bg-amber-100 has-checked:text-marca-navy dark:border-slate-700 dark:bg-slate-900 dark:has-checked:border-amber-500/60 dark:has-checked:bg-amber-500/20 dark:has-checked:text-amber-200">
              <input
                type="checkbox"
                className="accent-acento"
                checked={form.plazos.includes(n)}
                onChange={() => togglePlazo(n)}
              /> {n}
            </label>
          ))}
        </div>

        <Input
          label="Otro plazo (opcional)"
          name="plazoExtra"
          value={form.plazoExtra}
          onChange={on}
          inputMode="numeric"
          placeholder="Ej: 30"
        />
        <Input
          label="Validez del presupuesto (días)"
          name="validez"
          value={form.validez}
          onChange={on}
          inputMode="numeric"
        />
      </Card>

      {modalUsado && (
        <ModalUsado
          valor={form.usadoDetalle}
          onGuardar={(v) => { set({ usadoDetalle: v }); setModalUsado(false) }}
          onCerrar={() => setModalUsado(false)}
        />
      )}
    </div>
  )
}
