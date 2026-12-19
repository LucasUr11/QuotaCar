import logoBlanco from '../assets/logo-quotacar-blanco.png'

export default function Splash() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-marca-navy px-8">
            <img src={logoBlanco} alt="QuotaCar" className="w-full max-w-sm animate-pulse" />
            <div className="h-1 w-40 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-1/3 animate-[cargando_1.2s_ease-in-out_infinite] rounded-full bg-acento" />
            </div>
        </div>
    )
}