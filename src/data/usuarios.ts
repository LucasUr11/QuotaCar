import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import type { Usuario } from "../types";

export async function obtenerUsuario(uid: string): Promise<Usuario | null> {
    const snap = await getDoc(doc(db, 'usuarios', uid))
    if (!snap.exists()) return null
    const x = snap.data()
    return {
        uid,
        nombre: String(x.nombre ?? ''),
        apellido: String(x.apellido ?? ''),
        rol: x.rol === 'admin' ? 'admin' : 'vendedor',
        activo: x.activo === true,
    }
}

export const nombreCompleto = (u: Usuario): string => `${u.nombre} ${u.apellido}`.trim() || u.uid