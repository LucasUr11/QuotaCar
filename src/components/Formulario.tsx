import Card from './Card'
import { Input, Select } from './Field'
import type { ChangeEvent } from 'react'
import type { FormState } from '../types'

const PLAZOS = [6, 12, 18, 24, 36, 48, 60]

interface Props {
  form: FormState
  set: (p: Partial<FormState>) => void
}

export default function Formulario({ form, set }: Props) {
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
    <div className="grid gap-4 md:grid-cols-3">
      <Card titulo="Presupuesto">
        <Input label="Concesionaria" name="conc" value={form.conc} onChange={on} placeholder="Nombre que sale en el PDF" />
        <Input label="Cliente" name="cli" value={form.cli} onChange={on} />
        <Input label="Vendedor" name="vend" value={form.vend} onChange={on} />
        <Input label="Vehículo a llevar" name="veh" value={form.veh} onChange={on} placeholder="Ej: Toyota Hilux SRV 2024" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Precio" name="precio" value={form.precio} onChange={on} inputMode="decimal" />
          <Select label="Moneda del precio" name="monedaPrecio" value={form.monedaPrecio} onChange={on}>{monedas}</Select>
        </div>
      </Card>

      <Card titulo="Anticipo">
        <Select label="Cómo entrega el cliente" name="anticipoTipo" value={form.anticipoTipo} onChange={on}>
          <option value="ef">Efectivo</option>
          <option value="us">Vehículo usado</option>
          <option value="ambos">Efectivo + vehículo usado</option>
        </Select>
        {form.anticipoTipo !== 'us' && (
          <Input label="Efectivo (en la moneda del precio)" name="efectivo" value={form.efectivo} onChange={on} inputMode="decimal" />
        )}
        {form.anticipoTipo !== 'ef' && (
          <>
            <Input label="Vehículo usado entregado" name="usadoDesc" value={form.usadoDesc} onChange={on} placeholder="Modelo y año" />
            <Input label="Valor tomado (en la moneda del precio)" name="usadoValor" value={form.usadoValor} onChange={on} inputMode="decimal" />
          </>
        )}
        <Select label="Moneda de las cuotas" name="monedaCuota" value={form.monedaCuota} onChange={on}>{monedas}</Select>
        <Input
          label="Cotización del dólar de referencia (pesos por USD)"
          name="fx" value={form.fx} onChange={on} inputMode="decimal" placeholder="Ej: 1400"
          hint="Escribila a mano: dólar blue venta o el valor que quieras usar para negociar."
        />
      </Card>

      <Card titulo="Financiación">
        <Select label="Sistema de cuotas" name="sistema" value={form.sistema} onChange={on}>
          <option value="fr">Francés (cuota fija)</option>
          <option value="di">Interés directo (cuota fija simple)</option>
          <option value="al">Alemán (cuota decreciente)</option>
        </Select>
        <div className="grid grid-cols-2 gap-3">
          <Select label="Tipo de tasa" name="tipoTasa" value={form.tipoTasa} onChange={on}>
            <option value="tna">TNA (anual nominal)</option>
            <option value="tea">TEA (anual efectiva)</option>
            <option value="tnm">Mensual</option>
          </Select>
          <Input label="Tasa (%)" name="tasa" value={form.tasa} onChange={on} inputMode="decimal" />
        </div>
        <p className="mb-1 mt-3 text-sm text-slate-500 dark:text-slate-400">Plazos a mostrar (cuotas)</p>
        <div className="flex flex-wrap gap-2">
          {PLAZOS.map((n) => (
            <label key={n} className="flex cursor-pointer items-center gap-1.5 rounded-full border border-slate-300 px-3 py-1.5 text-sm dark:border-slate-700">
              <input type="checkbox" checked={form.plazos.includes(n)} onChange={() => togglePlazo(n)} /> {n}
            </label>
          ))}
        </div>
        <Input label="Otro plazo (opcional)" name="plazoExtra" value={form.plazoExtra} onChange={on} inputMode="numeric" placeholder="Ej: 30" />
        <Input label="Validez del presupuesto (días)" name="validez" value={form.validez} onChange={on} inputMode="numeric" />
      </Card>
    </div>
  )
}
