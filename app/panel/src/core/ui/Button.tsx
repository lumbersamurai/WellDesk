import type { ComponentProps } from 'react'

type Props = ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary' | 'danger'
}

const variants = {
  primary: 'bg-green-800 text-white hover:bg-green-900',
  secondary: 'border hover:bg-gray-500/10',
  danger: 'bg-red-700 text-white hover:bg-red-800',
}

export function Button({ variant = 'primary', className = '', ...props }: Props) {
  return (
    <button
      className={`min-h-11 rounded px-4 py-2 disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    />
  )
}