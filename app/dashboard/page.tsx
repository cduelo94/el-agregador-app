import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

export default async function DashboardPage({ searchParams }: { searchParams: { upgraded?: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const [{ data: profile }, { data: subscription }, { data: preferences }, { data: emailLog }, { data: latestEdition }] =
    await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('subscriptions').select('*').eq('user_id', user.id).single(),
      supabase.from('preferences').select('*').eq('user_id', user.id).single(),
      supabase.from('email_log').select('*').eq('user_id', user.id).order('sent_at', { ascending: false }).limit(7),
      supabase.from('editions').select('date, topics_count').order('date', { ascending: false }).limit(1).single(),
    ])

  const isPremium = subscription?.plan === 'premium'
  const isUpgraded = searchParams?.upgraded === 'true'

  return (
    <div className="min-h-screen" style={{ background: '#f4efe6' }}>
      {/* Nav */}
      <nav className="border-b-2 border-gray-800 px-6 py-4 bg-gray-900 text-white">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link href="/" className="font-masthead text-2xl">El Agregador</Link>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-400 uppercase tracking-wide">
              {profile?.full_name || user.email}
            </span>
            <span className={`text-xs font-bold uppercase tracking-widest px-2 py-1 ${isPremium ? 'bg-yellow-500 text-black' : 'bg-gray-600 text-white'}`}>
              {isPremium ? '⭐ Premium' : 'Free'}
            </span>
            <form action="/api/auth/signout" method="post">
              <button className="text-xs text-gray-400 hover:text-white uppercase tracking-wide">Salir</button>
            </form>
          </div>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {isUpgraded && (
          <div className="border-l-4 bg-white px-6 py-4 mb-8 text-sm font-serif" style={{ borderColor: '#2a7a3b' }}>
            <strong>¡Bienvenido a Premium!</strong> Ya puedes personalizar tus periódicos, formato y hora de entrega en el panel de preferencias.
          </div>
        )}

        {/* Masthead mini */}
        <div className="text-center border-b-4 border-double border-gray-800 pb-4 mb-8">
          <h1 className="font-masthead text-4xl text-gray-900">Tu dossier</h1>
          <p className="italic text-gray-500 text-sm mt-1">
            {latestEdition ? `Última edición: ${formatDate(latestEdition.date)}` : 'Próxima edición: mañana a las 7h'}
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Col principal */}
          <div className="md:col-span-2 space-y-6">
            {/* Estado de suscripción */}
            <div className="border-t-2 border-gray-800 pt-4">
              <p className="text-xs font-bold uppercase tracking-widest mb-3 text-gray-500">Tu plan</p>
              <div className="bg-white border border-gray-200 p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="font-serif text-2xl font-bold mb-1">{isPremium ? 'Premium' : 'Gratuito'}</h2>
                    {isPremium && subscription?.current_period_end && (
                      <p className="text-xs text-gray-500">
                        Renovación: {new Date(subscription.current_period_end).toLocaleDateString('es-ES')}
                      </p>
                    )}
                  </div>
                  {isPremium ? (
                    <form action="/api/subscribe" method="post">
                      <input type="hidden" name="action" value="portal" />
                      <button className="text-xs border border-gray-300 px-3 py-2 hover:bg-gray-50 uppercase tracking-widest font-bold">
                        Gestionar →
                      </button>
                    </form>
                  ) : (
                    <Link href="/pricing"
                      className="text-xs font-bold uppercase tracking-widest px-3 py-2 text-white"
                      style={{ background: '#1a1a1a', letterSpacing: '0.1em' }}>
                      Mejorar a Premium →
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Configuración rápida */}
            <div className="border-t-2 border-gray-800 pt-4">
              <div className="flex justify-between items-center mb-3">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Configuración del envío</p>
                <Link href="/dashboard/preferences" className="text-xs underline text-gray-600 hover:text-gray-900">
                  Editar →
                </Link>
              </div>
              <div className="bg-white border border-gray-200 p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-dashed border-gray-200 pb-3">
                  <span className="text-sm text-gray-600">Diarios incluidos</span>
                  <span className="text-sm font-bold font-serif">
                    {(preferences?.newspapers || ['La Vanguardia', 'La Razón', 'El País', 'ABC']).length} cabeceras
                  </span>
                </div>
                <div className="flex justify-between items-center border-b border-dashed border-gray-200 pb-3">
                  <span className="text-sm text-gray-600">Formato</span>
                  <span className="text-sm font-bold font-serif capitalize">
                    {preferences?.format === 'html' ? 'Periódico HTML' : preferences?.format === 'simplified' ? 'Simplificado' : 'Texto plano'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Hora de entrega</span>
                  <span className="text-sm font-bold font-serif">
                    {preferences?.delivery_hour ?? 7}:00 h
                    {!isPremium && <span className="text-xs text-gray-400 ml-1">(fijo)</span>}
                  </span>
                </div>
              </div>
            </div>

            {/* Historial */}
            <div className="border-t-2 border-gray-800 pt-4">
              <p className="text-xs font-bold uppercase tracking-widest mb-3 text-gray-500">Últimos envíos</p>
              {emailLog && emailLog.length > 0 ? (
                <div className="bg-white border border-gray-200 divide-y divide-gray-100">
                  {emailLog.map(log => (
                    <div key={log.id} className="flex justify-between items-center px-4 py-3">
                      <div>
                        <p className="text-sm font-serif font-bold">{formatDate(log.edition_date)}</p>
                        <p className="text-xs text-gray-400">
                          {new Date(log.sent_at).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <span className={`text-xs font-bold uppercase tracking-wider px-2 py-1 ${
                        log.status === 'sent' ? 'bg-green-100 text-green-700' :
                        log.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {log.status === 'sent' ? 'Enviado' : log.status === 'failed' ? 'Error' : log.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic bg-white border border-gray-200 px-4 py-6 text-center">
                  Aún no se ha enviado ningún dossier. El primero llegará mañana a las {preferences?.delivery_hour ?? 7}:00 h.
                </p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <div className="border-t-2 border-gray-800 pt-4">
              <p className="text-xs font-bold uppercase tracking-widest mb-3 text-gray-500">Archivo de ediciones</p>
              <Link href="/archivo"
                className="block bg-white border border-gray-200 p-4 hover:border-gray-400 transition-colors group">
                <p className="font-serif font-bold group-hover:underline">Ver todas las ediciones →</p>
                <p className="text-xs text-gray-400 mt-1">Accede a los dossiers anteriores en tu navegador</p>
              </Link>
            </div>

            {!isPremium && (
              <div className="border-t-2 pt-4" style={{ borderColor: '#8b0000' }}>
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: '#8b0000' }}>Premium</p>
                <div className="bg-gray-900 text-white p-5">
                  <p className="font-serif font-bold mb-3">Personaliza tu dossier</p>
                  <ul className="text-xs text-gray-300 space-y-1.5 mb-4">
                    {['Elige tus diarios', 'El Mundo, El Español…', 'Formato simplificado', 'Tu hora de entrega'].map(f => (
                      <li key={f}>✓ {f}</li>
                    ))}
                  </ul>
                  <Link href="/pricing"
                    className="block w-full text-center py-2 text-xs font-bold uppercase tracking-widest bg-white text-gray-900 hover:bg-gray-100">
                    Ver planes →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
