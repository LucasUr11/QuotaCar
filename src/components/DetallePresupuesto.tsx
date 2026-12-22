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

const titulo = 'text-sm font-bold text-marca-navy dark:text-white'

function Dato({ k, v }: { k: string; v: string }) {
    return (
        <div className="rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-3 dark:border-slate-700 dark:bg-slate-950/50">
            <dt className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">{k}</dt>
            <dd className="break-words text-sm font-semibold text-slate-800 dark:text-slate-100">{v}</dd>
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
        <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                <h3 className={titulo}>Condiciones</h3>
                <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    <Dato k="Sistema" v={SISTEMAS[f.sistema]} />
                    <Dato k="Tasa" v={`${f.tasa || '0'} % ${TASAS[f.tipoTasa]}`} />
                    {f.monedaPrecio !== f.monedaCuota && <Dato k="Cotización USD" v={`$ ${f.fx}`} />}
                    {f.anticipoTipo !== 'us' && <Dato k="Anticipo en efectivo" v={money(parseNumero(f.efectivo), m)} />}
                    {hayUsado && <Dato k="Valor tomado del usado" v={money(parseNumero(f.usadoValor), m)} />}
                    {hayUsado && f.usadoDesc && <Dato k="Usado (como figura en el PDF)" v={f.usadoDesc} />}
                </dl>
            </section>

            {hayUsado && (
                <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <h3 className={titulo}>Vehículo usado (datos internos)</h3>
                    {usadoCargado ? (
                        <>
                            <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                {CAMPOS.filter(([k]) => u[k]).map(([k, etiqueta]) => (
                                    <Dato key={k} k={etiqueta} v={u[k]} />
                                ))}
                            </dl>
                            {u.observaciones && (
                                <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-950/50">
                                    <p className="mb-1 text-xs font-medium text-slate-500 dark:text-slate-400">Observaciones</p>
                                    <p className="whitespace-pre-wrap break-words text-sm text-slate-800 dark:text-slate-100">{u.observaciones}</p>
                                </div>
                            )}
                        </>
                    ) : (
                        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No se cargaron datos internos del usado.</p>
                    )}
                </section>
            )}
        </div>
    )
}