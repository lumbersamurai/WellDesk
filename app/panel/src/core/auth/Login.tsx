import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '@/core/supabase'
import { useAuth } from './auth-context'

export function Login() {
  const { session } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [recuperando, setRecuperando] = useState(false)

  if (session) return <Navigate to="/" replace />

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setAviso(null)

    if (recuperando) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/`,
      })
      if (error) {
        setError('No se pudo enviar el correo. Inténtalo de nuevo en unos minutos.')
      } else {
        // El mensaje es el mismo exista o no la cuenta, para no revelar quién está registrado
        setAviso('Si ese correo está registrado, te enviamos un enlace para elegir una contraseña nueva. Ábrelo una sola vez.')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError('Correo o contraseña incorrectos.')
    }
    setBusy(false)
  }

  function cambiarModo() {
    setRecuperando(!recuperando)
    setError(null)
    setAviso(null)
  }

  return (
    <main className="min-h-screen grid place-items-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">WellDesk</h1>
        {recuperando && (
          <p className="text-sm opacity-70">
            Escribe tu correo y te enviaremos un enlace para elegir una contraseña nueva.
          </p>
        )}
        <input className="w-full border rounded p-3" type="email" placeholder="Correo"
               value={email} onChange={(e) => setEmail(e.target.value)} required />
        {!recuperando && (
          <input className="w-full border rounded p-3" type="password" placeholder="Contraseña"
                 value={password} onChange={(e) => setPassword(e.target.value)} required />
        )}
        {error && <p className="text-red-600">{error}</p>}
        {aviso && <p className="text-green-600">{aviso}</p>}
        <button className="w-full rounded p-3 bg-green-800 text-white disabled:opacity-50" disabled={busy}>
          {busy ? 'Enviando…' : recuperando ? 'Enviar enlace' : 'Entrar'}
        </button>
        <button type="button" className="w-full text-sm underline" onClick={cambiarModo}>
          {recuperando ? 'Volver a iniciar sesión' : '¿Olvidaste tu contraseña?'}
        </button>
      </form>
    </main>
  )
}