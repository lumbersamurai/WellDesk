import { useId, type ComponentProps } from 'react'

type Props = ComponentProps<'select'> & {
  label: string
  error?: string
}

export function Select({ label, error, className = '', children, ...props }: Props) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <select
        id={id}
        aria-invalid={!!error}
        className={`w-full min-h-11 rounded border p-3 ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}