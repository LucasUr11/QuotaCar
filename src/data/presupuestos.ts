import { addDoc, collection, getDocs, limit, orderBy, query, serverTimestamp, Timestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { INICIAL } from '../lib/formulario'
import type { FormState, PresupuestoGuardado, Simulacion } from '../types'

const ESPERA_MS = 15000

/** Guarda el presupuesto en Firestore y devuelve el id del documento. Falla si no responde en 15 s. */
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
    resultado: r, // lo que se calculó y se entregó al cliente, tal cual.-
    form, // copia completa del formulario: permite regenerar el PDF y reutilizarlo como base.-
  })])
  return ref.id
}

/** Los presupuestos más recientes primero. */
export async function listarPresupuestos(max = 100): Promise<PresupuestoGuardado[]> {
  const snap = await getDocs(query(collection(db, 'presupuestos'), orderBy('creadoEn', 'desc'), limit(max)))
  return snap.docs.map((d) => {
    const x = d.data()
    return {
      id: d.id,
      creadoEn: x.creadoEn instanceof Timestamp ? x.creadoEn.toDate() : null,
      vendedorId: String(x.vendedorId ?? ''),
      vendedorNombre: String(x.vendedorNombre ?? ''),
      concesionaria: String(x.concesionaria ?? ''),
      cliente: String(x.cliente ?? ''),
      vehiculo: String(x.vehiculo ?? ''),
      moneda: x.moneda === 'USD' ? 'USD' : 'ARS',
      precio: Number(x.precio) || 0,
      anticipo: Number(x.anticipo) || 0,
      saldo: Number(x.saldo) || 0,
      resultado: (x.resultado as Simulacion | undefined) ?? null,
      form: { ...INICIAL, ...(x.form as Partial<FormState>) },
    }
  })
}