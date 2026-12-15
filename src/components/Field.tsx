import type { ChangeEvent,InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { formatearMiles } from '../lib/format'

const base =
  'w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-slate-900 focus:outline-2 focus:outline-blue-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
const lbl = 'mb-1 mt-3 block text-sm text-slate-500 first:mt-0 dark:text-slate-400'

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
      <select className={base} {...props}>{children}</select>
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
