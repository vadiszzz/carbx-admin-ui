import type { ReactNode } from 'react'

export const Field = ({
  label,
  error,
  hint,
  children,
}: {
  label: string
  error?: string
  hint?: string
  children: ReactNode
}) => (
  <label className="field">
    <span className="field__label">{label}</span>
    {children}
    {error ? <span className="field__error">{error}</span> : null}
    {!error && hint ? <span className="field__hint">{hint}</span> : null}
  </label>
)
