import { collection, getDocs } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Sucursal } from '../types'

export async function obtenerSucursales(): Promise<Sucursal[]> {
  const snap = await getDocs(collection(db, 'sucursales'))
  return snap.docs
    .filter((d) => d.data().activo !== false)
    .map((d) => {
      const x = d.data()
      return {
        id: d.id,
        nombre: String(x.nombre ?? ''),
        direccion: String(x.direccion ?? ''),
        telefono: String(x.telefono ?? ''),
        horarios: String(x.horarios ?? ''),
        logo: String(x.logo ?? ''),
      }
    })
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
}