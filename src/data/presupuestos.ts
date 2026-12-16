import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { FormState, Simulacion } from "../types";

const ESPERA_MS = 15000;

export async function guardarPresupuesto(form: FormState, r: Simulacion): Promise<string> {
    const espera = new Promise<never>((_, rechazar) => setTimeout(() => rechazar(new Error('Sin respuesta')), ESPERA_MS))
    const ref = await Promise.race([espera, addDoc(collection(db, 'presupuestos'), {
        creadoEn: serverTimestamp(),
        vendedorId: form.vendId,
        vendedorNombre: form.vend,
        concesionaria: form.conc,
        cliente: form.cli,
        vehiculo: form.veh,
        moneda: r.moneda,
        precio: r.precio,
        anticipo: r.anticipo,
        saldo: r.saldo,
        form, // copia completa del formulario: permite regenerar el PDF y reutilizarlo como base
    })])
    return ref.id
}