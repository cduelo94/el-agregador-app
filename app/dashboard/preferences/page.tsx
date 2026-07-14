'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

const ALL_NEWSPAPERS = [
  { id: 'lavanguardia', name: 'La Vanguardia', domain: 'lavanguardia.com', free: true },
  { id: 'larazon',      name: 'La Razón',      domain: 'larazon.es',       free: true },
  { id: 'elpais',       name: 'El País',        domain: 'elpais.com',       free: true },
  { id: 'abc',          name: 'ABC',            domain: 'abc.es',           free: true },
  { id: 'elmundo',      name: 'El Mundo',       domain: 'elmundo.es',       free: false },
  { id: 'elespanol',    name: 'El Español',     domain: 'elespanol.com',    free: false },
  { id: 'publico',      name: 'Público',        domain: 'publico.es',       free: false },
  { id: 'elcorreo',     name: 'El Correo',      domain: 'elcorreo.com',     free: false },
  { id: 'lavoz',        name: 'La Voz de Galicia', domain: 'lavozdegalicia.es', free: false },
  { id: 'ara',          name: 'Ara',            domain: 'ara.cat',          free: false },
]

export default function PreferencesPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [isPremium, setIsPremium] = useState(false)
  const [selectedNewspapers, setSelectedNewspapers] = useState<string[]>(['lavanguardia', 'larazon', 'elpais', 'abc'])
  const [format, setFormat] = useState<'html'|'simplified'|'plain'>('html')
  const [deliveryHour, setDeliveryHour] = useState(7)
  const [active, setActive] = useState(true)
  const supabase = createClient()
  const router = useRouter()

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login'); return }
      const [{ data: prefs }, { data: sub }] = await Promise.all([
        supabase.from('preferences').select('*').eq('user_id', user.id).single(),
        supabase.from('subscriptions').select('plan').eq('user_id', user.id).single(),
      ])
      if (prefs) {
        setSelectedNewspapers(prefs.newspapers || ['lavanguardia','larazon','elpais','abc'])
        setFormat(prefs.format || 'html')
        setDeliveryHour(prefs.delivery_hour ?? 7)
        setActive(prefs.active ?? true)
      }
      setIsPremium(sub?.plan === 'premium')
      setLoading(false)
    }
    load()
  }, [])

  function toggleNewspaper(id: string) {
    const np = ALL_NEWSPAPERS.find(n => n.id === id)
    if (!isPremium && !np?.free) return
    setSelectedNewspapers(prev =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter(n => n !== id) : prev) : [...prev, id]
    )
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const res = await fetch('/api/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ newspapers: selectedNewspapers, format, delivery_hour: deliveryHour, active }),
    })
    if (!res.ok) { const d = await res.json(); setError(d.error || 'Error') }
    else { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    setSaving(false)
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#f4efe6' }}>
      <p className="font-serif italic text-gray-500">Cargando...</p>
    </div>
  )

  return (
    <div className="min-h-screen" style={{ background: '#f4efe6' }}>
      <nav className="border-b-2 border-gray-800 px-6 py-4 bg-gray-900 text-white">
        <div className="max-w-3xl mx-auto flex justify-between items-center">
          <Link href="/" className="font-masthead text-2xl">El Agregador</Link>
          <Link href="/dashboard" className="text-xs text-gray-400 hover:text-white uppercase tracking-wide">← Dashboard</Link>
        </div>
      </nav>
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="text-center border-b-4 border-double border-gray-800 pb-4 mb-8">
          <h1 className="font-masthead text-4xl">Preferencias</h1>
          <p className="italic text-gray-500 text-sm mt-1">Configura tu dossier diario</p>
        </div>
        {!isPremium && (
          <div className="border-l-4 bg-white px-5 py-4 mb-8 text-sm" style={{ borderColor: '#8b0000' }}>
            <strong>Plan gratuito:</strong> algunas opciones requieren Premium.{' '}
            <Link href="/pricing" className="underline font-bold">Ver planes →</Link>
          </div>
        )}
        {saved && <div className="border-l-4 bg-white px-5 py-3 mb-6 text-sm font-bold" style={{ borderColor: '#2a7a3b', color: '#2a7a3b' }}>✓ Guardado</div>}
        {error && <div className="border border-red-300 bg-red-50 text-red-700 px-4 py-3 text-sm mb-6">{error}</div>}

        <form onSubmit={handleSave} className="space-y-10">
          {/* Periódicos */}
          <section>
            <div className="border-t-2 border-gray-800 pt-4 mb-4">
              <h2 className="font-serif text-xl font-bold">Periódicos</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {ALL_NEWSPAPERS.map(n => {
                const selected = selectedNewspapers.includes(n.id)
                const locked = !isPremium && !n.free
                return (
                  <button key={n.id} type="button" onClick={() => toggleNewspaper(n.id)} disabled={locked}
                    className={`text-left p-3 border-2 transition-all text-sm
                      ${selected && !locked ? 'border-gray-800 bg-white font-bold' : 'border-gray-200 bg-white hover:border-gray-400'}
                      ${locked ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <span className="font-serif">{n.name}</span>
                    <span className="block text-xs text-gray-400 mt-0.5">{n.domain}</span>
                    {locked && <span className="block text-xs mt-1 font-bold" style={{ color: '#8b0000' }}>Premium</span>}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Formato */}
          <section>
            <div className="border-t-2 border-gray-800 pt-4 mb-4">
              <h2 className="font-serif text-xl font-bold">Formato del email</h2>
            </div>
            <div className="space-y-2">
              {[
                { value: 'html', label: 'Periódico HTML', desc: 'Layout completo con columnas y tipografía.', free: true },
                { value: 'simplified', label: 'Simplificado', desc: 'HTML limpio. Ideal para móvil.', free: false },
                { value: 'plain', label: 'Texto plano', desc: 'Sin formato. Compatible con todo.', free: false },
              ].map(opt => {
                const locked = !isPremium && !opt.free
                return (
                  <label key={opt.value} className={`flex items-start gap-3 p-4 border-2 cursor-pointer
                    ${format === opt.value ? 'border-gray-800 bg-white' : 'border-gray-200 bg-white'}
                    ${locked ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-300'}`}>
                    <input type="radio" name="format" value={opt.value} checked={format === opt.value}
                      onChange={() => !locked && setFormat(opt.value as 'html'|'simplified'|'plain')}
                      disabled={locked} className="mt-1" />
                    <div>
                      <span className="font-bold text-sm">{opt.label}</span>
                      {locked && <span className="ml-2 text-xs font-bold" style={{ color: '#8b0000' }}>Premium</span>}
                      <p className="text-xs text-gray-500 mt-0.5">{opt.desc}</p>
                    </div>
                  </label>
                )
              })}
            </div>
          </section>

          {/* Hora */}
          <section>
            <div className="border-t-2 border-gray-800 pt-4 mb-4">
              <h2 className="font-serif text-xl font-bold">Hora de entrega</h2>
              {!isPremium && <p className="text-xs text-gray-500 mt-1">Solo Premium. El free recibe a las 7:00 h.</p>}
            </div>
            <select value={deliveryHour} onChange={e => !(!isPremium) && setDeliveryHour(Number(e.target.value))}
              disabled={!isPremium}
              className="w-full md:w-48 px-4 py-3 border-2 border-gray-300 bg-white font-serif disabled:opacity-50 focus:border-gray-800 outline-none">
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i} value={i}>{String(i).padStart(2, '0')}:00 h</option>
              ))}
            </select>
          </section>

          {/* Pausar */}
          <section className="border-t border-gray-300 pt-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} className="w-4 h-4" />
              <div>
                <span className="font-bold text-sm">Recibir el dossier diario</span>
                <p className="text-xs text-gray-500 mt-0.5">Desactiva para pausar los envíos</p>
              </div>
            </label>
          </section>

          <button type="submit" disabled={saving}
            className="w-full py-4 text-sm font-bold uppercase tracking-widest text-white disabled:opacity-50"
            style={{ background: '#1a1a1a' }}>
            {saving ? 'Guardando…' : 'Guardar preferencias →'}
          </button>
        </form>
      </div>
    </div>
  )
}
