import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper">
      <form onSubmit={handleLogin} className="bg-surface border border-line rounded-card p-8 w-full max-w-sm space-y-4">
        <h1 className="font-display text-xl">Portal de cliente</h1>
        <input
          type="email" placeholder="Correo" value={email} onChange={e => setEmail(e.target.value)}
          className="w-full text-sm border border-line rounded-lg px-3 py-2"
        />
        <input
          type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)}
          className="w-full text-sm border border-line rounded-lg px-3 py-2"
        />
        {error && <p className="text-sm text-danger">{error}</p>}
        <button className="w-full bg-ink text-white text-sm rounded-lg py-2">Entrar</button>
      </form>
    </div>
  )
}
