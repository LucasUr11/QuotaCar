import logoBlanco from '../assets/logo-quotacar-blanco.png'

export default function Splash() {
    return (
        <div className="relative flex min-h-screen min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-marca-navy px-5 py-10">
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/5 blur-3xl" aria-hidden="true" />
            <div className="relative flex w-full max-w-md flex-col items-center gap-7 rounded-[2rem] border border-white/10 bg-white/[0.035] px-5 py-8 shadow-[0_24px_80px_-32px_rgba(0,0,0,0.8)] backdrop-blur-sm sm:px-8 sm:py-10">
                <picture>
                    <source srcSet="/favicon.png" media="(max-width: 639px)" />
                    <img
                        src={logoBlanco}
                        alt="QuotaCar"
                        className="w-[72px] animate-pulse object-contain sm:w-[280px]"
                    />
                </picture>
                <div className="h-1 w-32 overflow-hidden rounded-full bg-white/10 sm:w-40">
                    <div className="h-full w-1/3 animate-[cargando_1.2s_ease-in-out_infinite] rounded-full bg-acento" />
                </div>
            </div>
        </div>
    )
}