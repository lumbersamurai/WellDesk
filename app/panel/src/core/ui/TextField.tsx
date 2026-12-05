import { useId, type ComponentProps } from 'react'

type Props = ComponentProps<'input'> & {
  label: string
  error?: string
}

export function TextField({ label, error, className = '', ...props }: Props) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <input
        id={id}
        aria-invalid={!!error}
        className={`w-full min-h-11 rounded border p-3 ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}