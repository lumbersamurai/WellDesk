import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/core/supabase'
import { Button } from '@/core/ui/Button'
import { TextField } from '@/core/ui/TextField'
import { useToast } from '@/core/ui/toast-context'
import { useAuth } from './auth-context'

export function ResetPasswordPage() {
  const { profile } = useAuth()
  const aviso = useToast()
  const navigate = useNavigate()
  const [clave, setClave] = useState('')
  const [repetir, setRepetir] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (clave.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (clave !== repetir) {
      setError('Las contraseñas no coinciden.')
      return
    }
    setEnviando(true)
    const { error } = await supabase.auth.updateUser({ password: clave })
    setEnviando(false)
    if (error) {
      setError(error.message)
      return
    }
    aviso('Contraseña actualizada')
    navigate(profile?.role === 'admin' ? '/agenda' : '/mi-agenda', { replace: true })
  }

  return (
    <main className="grid min-h-screen place-items-center p-4">
      <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
        <h1 className="text-2xl font-semibold">Nueva contraseña</h1>
        <TextField label="Contraseña nueva (mínimo 8 caracteres)" type="password"
                   autoComplete="new-password" value={clave}
                   onChange={(e) => setClave(e.target.value)} required />
        <TextField label="Repite la contraseña" type="password"
                   autoComplete="new-password" value={repetir}
                   onChange={(e) => setRepetir(e.target.value)} required />
        {error && <p className="text-red-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Guardar contraseña'}
        </Button>
        <Link to="/" className="block text-center text-sm underline">Cancelar</Link>
      </form>
    </main>
  )
}