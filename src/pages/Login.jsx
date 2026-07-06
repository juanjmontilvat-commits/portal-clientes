import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loadingLogin, setLoadingLogin] = useState(false)
  const { session } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (session) navigate('/', { replace: true })
  }, [session])

  async function handleLogin(e) {
    e.preventDefault()
    setError('')
    setLoadingLogin(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setLoadingLogin(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <form onSubmit={handleLogin} className="bg-surface shadow-card rounded-card p-9 w-full max-w-sm space-y-5">
        <div>
          <p className="text-xs text-accent font-medium uppercase tracking-wide mb-1">REFRESKITO</p>
          <h1 className="font-display text-2xl">Portal de cliente</h1>
        </div>
        <div className="space-y-3">
          <input
            type="email" placeholder="Correo" value={email} onChange={e => setEmail(e.target.value)}
            className="w-full text-sm border border-line rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
          <input
            type="password" placeholder="Contraseña" value={password} onChange={e => setPassword(e.target.value)}
            className="w-full text-sm border border-line rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </div>
        {error && <p className="text-sm text-danger bg-danger-soft rounded-lg px-3 py-2">{error}</p>}
        <button disabled={loadingLogin} className="w-full bg-ink text-white text-sm font-medium rounded-xl py-2.5 disabled:opacity-60 hover:opacity-90 transition-opacity">
          {loadingLogin ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
