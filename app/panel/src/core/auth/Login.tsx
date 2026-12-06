import { useState, type SubmitEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '@/core/supabase'
import { useAuth } from './auth-context'

export function Login() {
    const { session } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [busy, setBusy] = useState(false)


    async function onSubmit(e: SubmitEvent) {
        e.preventDefault()
        setBusy(true)
        setError(null)
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) {
            console.log(error.message)   // temporal, bórrala después
            setError('Correo o contraseña incorrectos.')
        }
        setBusy(false)
    }

    if (session) return <Navigate to="/" replace />
    return (
        <main className="min-h-screen grid place-items-center p-4">
            <form onSubmit={onSubmit} className="w-full max-w-sm space-y-4">
                <h1 className="text-2xl font-semibold">WellDesk</h1>
                <input className="w-full border rounded p-3" type="email" placeholder="Correo"
                    value={email} onChange={(e) => setEmail(e.target.value)} required />
                <input className="w-full border rounded p-3" type="password" placeholder="Contraseña"
                    value={password} onChange={(e) => setPassword(e.target.value)} required />
                {error && <p className="text-red-600">{error}</p>}
                <button className="w-full rounded p-3 bg-green-800 text-white disabled:opacity-50" disabled={busy}>
                    {busy ? 'Entrando…' : 'Entrar'}
                </button>
            </form>
        </main>
    )
}