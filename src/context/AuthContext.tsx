import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '../lib/firebase'
import { obtenerUsuario, guardarPerfil } from '../data/usuarios'
import type { Usuario } from '../types'

type Estado = 'cargando' | 'sin-sesion' | 'sin-acceso' | 'listo'

interface AuthValor {
    estado: Estado
    splash: boolean
    usuario: Usuario | null
    ingresar: (usuario: string, clave: string) => Promise<void>
    actualizarPerfil: (d: { nombre: string; apellido: string; foto: string }) => Promise<void>
    salir: () => Promise<void>
}

const Ctx = createContext<AuthValor | null>(null)
const SPLASH_MS = 1300

/** "juan" -> "juan@quotacar.app". Si ya trae un @, se usa tal cual. */
export const usuarioAEmail = (u: string): string => {
    const v = u.trim().toLowerCase()
    return v.includes('@') ? v : `${v}@quotacar.app`
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [estado, setEstado] = useState<Estado>('cargando')
    const [usuario, setUsuario] = useState<Usuario | null>(null)
    const [splash, setSplash] = useState(true)

    // Pantalla de carga con el logo: mínimo SPLASH_MS al abrir la app.
    useEffect(() => {
        const t = setTimeout(() => setSplash(false), SPLASH_MS)
        return () => clearTimeout(t)
    }, [])

    useEffect(() => {
        return onAuthStateChanged(auth, async (u) => {
            if (!u) {
                setUsuario(null)
                setEstado('sin-sesion')
                return
            }
            setEstado('cargando')
            try {
                const perfil = await obtenerUsuario(u.uid)
                if (perfil && perfil.activo) {
                    setUsuario(perfil)
                    setEstado('listo')
                } else {
                    setUsuario(null)
                    setEstado('sin-acceso')
                }
            } catch (e) {
                console.error('No se pudo leer el perfil del usuario', e)
                setUsuario(null)
                setEstado('sin-acceso')
            }
        })
    }, [])

    const ingresar = useCallback(async (u: string, clave: string) => {
        await signInWithEmailAndPassword(auth, usuarioAEmail(u), clave)
        setSplash(true)
        setTimeout(() => setSplash(false), SPLASH_MS)
    }, [])

    const salir = useCallback(() => signOut(auth), [])

    const actualizarPerfil = useCallback(
        async (d: { nombre: string; apellido: string; foto: string; }) => {
            if (!usuario) return
            await guardarPerfil(usuario.uid, d)
            setUsuario({ ...usuario, ...d})
        },
        [usuario],
    )

    return <Ctx.Provider value={{ estado, splash, usuario, ingresar, salir, actualizarPerfil }}>{children}</Ctx.Provider>
}

export function useAuth(): AuthValor {
    const v = useContext(Ctx)
    if (!v) throw new Error('useAuth debe usarse dentro de AuthProvider')
    return v
}