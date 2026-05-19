import type { ReactNode } from 'react'

interface FieldProps {
  label: string
  hint?: string
  children: ReactNode
}

export default function Field({ label, hint, children }: FieldProps): JSX.Element {
  return (
    <div>
      <div className="mb-1.5 text-xs uppercase tracking-widest text-neutral-500">{label}</div>
      {children}
      {hint && <div className="mt-1 text-xs text-neutral-500">{hint}</div>}
    </div>
  )
}
