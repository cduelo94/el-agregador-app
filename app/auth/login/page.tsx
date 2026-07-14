'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false); return }
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f4efe6' }}>
      <nav className="border-b border-gray-300 px-6 py-4">
        <Link href="/" className="font-masthead text-2xl text-gray-900">El Agregador</Link>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center border-b-4 border-double border-gray-800 pb-6 mb-8">
            <h1 className="font-masthead text-4xl text-gray-900 mb-1">Iniciar sesión</h1>
            <p className="italic text-gray-500 text-sm">Accede a tu dossier diario</p>
          </div>

          {error && (
            <div className="border border-red-300 bg-red-50 text-red-700 px-4 py-3 text-sm mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">
                Correo electrónico
              </label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                required autoComplete="email"
                className="w-full px-4 py-3 border-2 border-gray-300 bg-white focus:border-gray-800 outline-none transition-colors font-serif"
                placeholder="tu@email.com"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">
                Contraseña
              </label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)}
                required autoComplete="current-password"
                className="w-full px-4 py-3 border-2 border-gray-300 bg-white focus:border-gray-800 outline-none transition-colors font-serif"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full py-3 text-sm font-bold uppercase tracking-widest text-white disabled:opacity-50 transition-opacity hover:opacity-90"
              style={{ background: '#1a1a1a', letterSpacing: '0.15em' }}
            >
              {loading ? 'Entrando...' : 'Entrar →'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            ¿No tienes cuenta?{' '}
            <Link href="/auth/signup" className="font-bold underline text-gray-800 hover:text-gray-600">
              Regístrate gratis
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
