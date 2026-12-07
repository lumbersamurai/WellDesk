import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/core/supabase'
import { AuthContext, type Profile } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  // undefined = todavía no sabemos si hay sesión
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [loaded, setLoaded] = useState<{ userId: string; profile: Profile | null } | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'PASSWORD_RECOVERY') navigate('/restablecer', { replace: true })
    })
    return () => data.subscription.unsubscribe()
  }, [navigate])

  useEffect(() => {
    if (!session) return
    let active = true
    supabase
      .from('core_profiles')
      .select('id, role, full_name')
      .eq('id', session.user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setLoaded({ userId: session.user.id, profile: data })
      })
    return () => { active = false }
  }, [session])

  const profile = session && loaded?.userId === session.user.id ? loaded.profile : null
  const loading = session === undefined || (session !== null && loaded?.userId !== session.user.id)

  return (
    <AuthContext.Provider
      value={{
        loading,
        session: session ?? null,
        profile,
        signOut: async () => { await supabase.auth.signOut() },
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}