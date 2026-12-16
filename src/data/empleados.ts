import { collection, getDocs, orderBy, query } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Empleado } from '../types'

export async function obtenerEmpleados(): Promise<Empleado[]> {
  const snap = await getDocs(query(collection(db, 'empleados'), orderBy('nombre')))
  return snap.docs
    .filter((d) => d.data().activo !== false)
    .map((d) => ({ id: d.id, nombre: String(d.data().nombre ?? '') }))
}