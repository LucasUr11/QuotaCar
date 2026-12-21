import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Input, InputNumero, Select, Textarea } from "./Field";
import type { UsadoDetalle } from "../types";

interface Props {
    valor: UsadoDetalle
    onGuardar: (v: UsadoDetalle) => void
    onCerrar: () => void
}

const btn =
    'cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'

export default function ModalUsado({ valor, onGuardar, onCerrar }: Props) {
    const ref = useRef<HTMLDialogElement>(null)
    const [d, setD] = useState<UsadoDetalle>(valor)

    useEffect(() => {
        ref.current?.showModal()
    }, [])

    const on = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
        setD((x) => ({ ...x, [e.target.name]: e.target.value }))

    return (
        <dialog
            ref={ref}
            onClose={onCerrar}
            onClick={(e) => { if (e.target === ref.current) onCerrar() }}
            className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl bg-white p-0 text-marca-navy backdrop:bg-black/60 dark:bg-slate-900 dark:text-slate-100"
        >
            <div className="p-5">
                <h2 className="text-lg font-bold">Datos internos del vehículo usado</h2>
                <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
                    Esta información queda guardada con el presupuesto, pero no aparece en el PDF.
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                    <Input label="Marca" name="marca" value={d.marca} onChange={on} />
                    <Input label="Modelo" name="modelo" value={d.modelo} onChange={on} />
                    <Input label="Versión" name="version" value={d.version} onChange={on} />
                    <Input label="Año" name="anio" value={d.anio} onChange={on} inputMode="numeric" maxLength={4} />
                    <Input
                        label="Dominio" name="dominio" value={d.dominio} maxLength={9} placeholder="AB123CD"
                        onChange={(e) => setD((x) => ({ ...x, dominio: e.target.value.toUpperCase() }))}
                    />
                    <InputNumero label="Kilometraje real" name="kmReal" value={d.kmReal} onChange={on} />
                    <Input label="Color" name="color" value={d.color} onChange={on} />
                    <Select label="Combustible" name="combustible" value={d.combustible} onChange={on}>
                        <option value="">Sin especificar</option>
                        <option>Nafta</option>
                        <option>Diésel</option>
                        <option>GNC</option>
                        <option>Híbrido</option>
                        <option>Eléctrico</option>
                    </Select>
                    <div className="sm:col-span-2">
                        <Select label="Estado general" name="estado" value={d.estado} onChange={on}>
                            <option value="">Sin especificar</option>
                            <option>Excelente</option>
                            <option>Bueno</option>
                            <option>Regular</option>
                            <option>Necesita reparaciones</option>
                        </Select>
                    </div>
                    <div className="sm:col-span-2">
                        <Textarea label="Observaciones" name="observaciones" value={d.observaciones} onChange={on} placeholder="Detalles, reparaciones pendientes, documentación, etc." />
                    </div>
                </div>

                <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <button type="button" onClick={onCerrar} className={btn}>Cancelar</button>
                    <button
                        type="button" onClick={() => onGuardar(d)}
                        className="cursor-pointer rounded-lg bg-acento px-4 py-2 text-sm font-bold text-marca-navy hover:bg-amber-400"
                    >
                        Guardar datos
                    </button>
                </div>
            </div>
        </dialog>
    )
}