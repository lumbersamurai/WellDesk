import { createContext, useContext } from 'react'

export type ToastKind = 'ok' | 'error'
export type ToastApi = (message: string, kind?: ToastKind) => void

export const ToastContext = createContext<ToastApi | null>(null)

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast debe usarse dentro de <ToastProvider>')
  return ctx
}