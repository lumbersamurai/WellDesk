import { createContext, useContext } from 'react'
import type { Session } from '@supabase/supabase-js'

export type Role = 'admin' | 'therapist'
export type Profile = { id: string; role: Role; full_name: string }

export type AuthState = {
  loading: boolean
  session: Session | null
  profile: Profile | null
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}