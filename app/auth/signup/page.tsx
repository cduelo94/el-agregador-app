'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { full_name: name }, emailRedirectTo: `${location.origin}/auth/callback` },
    })
    if (error) { setError(error.message); setLoading(false); return }
    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center" style={{ background: '#f4efe6' }}>
        <div className="max-w-md text-center px-6">
          <h1 className="font-masthead text-4xl mb-4">¡Casi listo!</h1>
          <div className="border-l-4 border-gray-800 pl-6 text-left">
            <p className="font-serif text-lg text-gray-700 mb-2">
              Te hemos enviado un email de confirmación a <strong>{email}</strong>.
            </p>
            <p className="text-sm text-gray-500">
              Haz clic en el enlace del correo para activar tu cuenta y empezar a recibir el dossier mañana por la mañana.
            </p>
          </div>
          <Link href="/" className="inline-block mt-8 text-sm underline text-gray-600">← Volver al inicio</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#f4efe6' }}>
      <nav className="border-b border-gray-300 px-6 py-4">
        <Link href="/" className="font-masthead text-2xl text-gray-900">El Agregador</Link>
      </nav>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center border-b-4 border-double border-gray-800 pb-6 mb-8">
            <h1 className="font-masthead text-4xl text-gray-900 mb-1">Crear cuenta</h1>
            <p className="italic text-gray-500 text-sm">Gratis · Sin tarjeta · Empieza mañana</p>
          </div>

          {error && (
            <div className="border border-red-300 bg-red-50 text-red-700 px-4 py-3 text-sm mb-6">{error}</div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {[
              { label: 'Nombre', value: name, setter: setName, type: 'text', placeholder: 'Tu nombre', auto: 'name' },
              { label: 'Correo electrónico', value: email, setter: setEmail, type: 'email', placeholder: 'tu@email.com', auto: 'email' },
              { label: 'Contraseña', value: password, setter: setPassword, type: 'password', placeholder: 'Mínimo 8 caracteres', auto: 'new-password' },
            ].map(field => (
              <div key={field.label}>
                <label className="block text-xs font-bold uppercase tracking-widest text-gray-600 mb-2">{field.label}</label>
                <input
                  type={field.type} value={field.value} onChange={e => field.setter(e.target.value)}
                  required autoComplete={field.auto} placeholder={field.placeholder}
                  minLength={field.type === 'password' ? 8 : undefined}
                  className="w-full px-4 py-3 border-2 border-gray-300 bg-white focus:border-gray-800 outline-none transition-colors font-serif"
                />
              </div>
            ))}

            <button
              type="submit" disabled={loading}
              className="w-full py-3 text-sm font-bold uppercase tracking-widest text-white disabled:opacity-50"
              style={{ background: '#1a1a1a', letterSpacing: '0.15em' }}
            >
              {loading ? 'Creando cuenta...' : 'Crear cuenta gratis →'}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-4">
            Al registrarte aceptas recibir el dossier diario por email.
          </p>
          <p className="text-center text-sm text-gray-500 mt-4">
            ¿Ya tienes cuenta?{' '}
            <Link href="/auth/login" className="font-bold underline text-gray-800">Iniciar sesión</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
