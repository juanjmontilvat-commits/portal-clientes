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
        <button disabled={loadingLogin} className="w-full bg-ink text-white text-sm rounded-lg py-2 disabled:opacity-60">
          {loadingLogin ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
