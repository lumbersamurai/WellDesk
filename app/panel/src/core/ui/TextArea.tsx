import { useId, type ComponentProps } from 'react'

type Props = ComponentProps<'textarea'> & {
  label: string
  error?: string
}

export function TextArea({ label, error, className = '', ...props }: Props) {
  const id = useId()
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-sm font-medium">{label}</label>
      <textarea
        id={id}
        aria-invalid={!!error}
        className={`w-full min-h-24 rounded border p-3 ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  )
}