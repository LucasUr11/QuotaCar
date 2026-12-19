import type { ChangeEvent,InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { formatearMiles } from '../lib/format'

const base =
  'w-full rounded-2xl border border-slate-200 bg-slate-50/80 px-4 py-3 text-slate-900 shadow-sm shadow-slate-200/40 transition duration-200 focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-300/25 dark:border-slate-700 dark:bg-slate-950/70 dark:text-slate-100 dark:shadow-none dark:focus:border-amber-400 dark:focus:bg-slate-900'
const lbl = 'mb-2 mt-4 block text-sm font-semibold text-slate-600 first:mt-0 dark:text-slate-300'

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }
export function Input({ label, hint, ...props }: InputProps) {
  return (
    <div>
      <label className={lbl}>{label}</label>
      <input type="text" className={base} {...props} />
      {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  )
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; children: ReactNode }
export function Select({ label, children, ...props }: SelectProps) {
  return (
    <div>
      <label className={lbl}>{label}</label>
      <div className="relative">
        <select
          className={base + ' cursor-pointer appearance-none pr-11'}
          {...props}
        >
          {children}
        </select>
        <svg
          className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path d="m7 10 5 5 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  )
}

export function InputNumero({ onChange, ...props }: InputProps) {
  const alCambiar = (e: ChangeEvent<HTMLInputElement>) => {
    const el = e.target
    const pos = el.selectionStart ?? el.value.length
    const antes = el.value.slice(0, pos).replace(/\./g, '').length
    const f = formatearMiles(el.value)
    let n = 0
    let i = 0
    while (i < f.length && n < antes) {
      if (f[i] !== '.') n++
      i++
    }
    el.value = f
    el.setSelectionRange(i, i)
    onChange?.(e)
  }
  return <Input inputMode="decimal" {...props} onChange={alCambiar} />
}

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }
export function Textarea({ label, ...props }: TextareaProps) {
  return (
    <div>
      <label className={lbl}>{label}</label>
      <textarea rows={4} className={base} {...props} />
    </div>
  )
}