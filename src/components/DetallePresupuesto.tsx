import { money } from "../lib/format";
import { parseNumero } from "../lib/finance";
import type { PresupuestoGuardado, UsadoDetalle } from "../types";

const SISTEMAS = { fr: 'Francés (cuota fija)', di: 'Interés directo', al: 'Alemán (cuota decreciente)' }
const TASAS = { tna: 'TNA', tea: 'TEA', tnm: 'mensual' }
const CAMPOS: [keyof UsadoDetalle, string][] = [
    ['marca', 'Marca'], ['modelo', 'Modelo'], ['version', 'Versión'], ['anio', 'Año'],
    ['dominio', 'Dominio'], ['kmReal', 'Kilometraje real'], ['color', 'Color'],
    ['combustible', 'Combustible'], ['estado', 'Estado general'],
]

const titulo = 'mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400'

function Dato({ k, v }: { k: string; v: string }) {
    return (
        <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">{k}</dt>
            <dd className="text-sm font-medium">{v}</dd>
        </div>
    )
}

export default function DetallePresupuesto({ p }: { p: PresupuestoGuardado }) {
    const f = p.form
    const m = f.monedaPrecio
    const u = f.usadoDetalle
    const hayUsado = f.anticipoTipo !== 'ef'
    const usadoCargado = Object.values(u).some(Boolean)

    return (
        <div className="space-y-4 pt-3">
            <section>
                <h3 className={titulo}>Condiciones</h3>
                <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <Dato k="Sistema" v={SISTEMAS[f.sistema]} />
                    <Dato k="Tasa" v={`${f.tasa || '0'} % ${TASAS[f.tipoTasa]}`} />
                    {f.monedaPrecio !== f.monedaCuota && <Dato k="Cotización USD" v={`$ ${f.fx}`} />}
                    {f.anticipoTipo !== 'us' && <Dato k="Anticipo en efectivo" v={money(parseNumero(f.efectivo), m)} />}
                    {hayUsado && <Dato k="Valor tomado del usado" v={money(parseNumero(f.usadoValor), m)} />}
                    {hayUsado && f.usadoDesc && <Dato k="Usado (como figura en el PDF)" v={f.usadoDesc} />}
                </dl>
            </section>

            {hayUsado && (
                <section>
                    <h3 className={titulo}>Vehículo usado (datos internos)</h3>
                    {usadoCargado ? (
                        <>
                            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {CAMPOS.filter(([k]) => u[k]).map(([k, etiqueta]) => (
                                    <Dato key={k} k={etiqueta} v={u[k]} />
                                ))}
                            </dl>
                            {u.observaciones && (
                                <div className="mt-3">
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Observaciones</p>
                                    <p className="whitespace-pre-wrap text-sm">{u.observaciones}</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="text-sm text-slate-500 dark:text-slate-400">No se cargaron datos internos del usado.</p>
                    )}
                </section>
            )}
        </div>
    )
}