import { useAuth } from '../context/AuthContext'

export default function SinAcceso() {
    const { salir } = useAuth()
    return (
        <div className="flex min-h-screen items-center justify-center bg-fondo p-4 dark:bg-slate-950">
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
                <h1 className="text-lg font-bold">Sin acceso</h1>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Tu usuario existe, pero todavía no está habilitado en la aplicación. Pedile al administrador que lo active.
                </p>
                <button
                    type="button" onClick={() => void salir()}
                    className="mt-5 cursor-pointer rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                    Cerrar sesión
                </button>
            </div>
        </div>
    )
}