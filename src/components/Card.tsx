import type { ReactNode } from 'react'

export default function Card({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="rounded-[1.75rem] border border-slate-200/80 bg-white p-5 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)] dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-5 flex items-center gap-3">
        <span className="h-8 w-1 rounded-full bg-acento" aria-hidden="true" />
        <h2 className="text-sm font-bold uppercase tracking-[0.16em] text-marca-navy dark:text-slate-100">{titulo}</h2>
      </div>
      <div className="space-y-1">
        {children}
      </div>
    </section>
  )
}
