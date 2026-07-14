import Link from 'next/link'

const FREE_FEATURES = [
  'Dossier diario de 7-8 temas',
  '4 diarios: La Vanguardia, La Razón, El País, ABC',
  'Formato periódico HTML',
  'Entrega a las 7:00 AM',
  'Archivo de las últimas ediciones',
]

const PREMIUM_FEATURES = [
  'Todo lo del plan gratuito',
  'Elige tus diarios (hasta 10 cabeceras)',
  'El Mundo, El Español, Público + prensa regional',
  'Formato simplificado o texto plano',
  'Elige tu hora de entrega (0h–23h)',
  'Soporte prioritario',
]

export default function PricingPage() {
  return (
    <div className="min-h-screen" style={{ background: '#f4efe6' }}>
      {/* Nav */}
      <nav className="border-b border-gray-300 px-6 py-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link href="/" className="font-masthead text-2xl text-gray-900">El Agregador</Link>
          <div className="flex gap-4 text-sm">
            <Link href="/auth/login" className="text-gray-600 hover:text-gray-900">Iniciar sesión</Link>
            <Link href="/auth/signup" className="px-4 py-2 text-white text-xs font-bold uppercase tracking-wider" style={{ background: '#1a1a1a' }}>
              Registrarse
            </Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-16">
        <div className="text-center mb-14">
          <h1 className="font-serif text-5xl font-bold mb-4">Planes</h1>
          <p className="text-gray-500 italic text-lg">Elige el nivel que mejor se adapta a tu rutina lectora</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* FREE */}
          <div className="border-2 border-gray-800 bg-white p-8">
            <div className="border-b-2 border-gray-200 pb-6 mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-2">Plan</p>
              <h2 className="font-serif text-4xl font-bold mb-1">Gratuito</h2>
              <p className="text-3xl font-bold text-gray-900">0 € <span className="text-sm font-normal text-gray-500">/ mes</span></p>
            </div>
            <ul className="space-y-3 mb-8">
              {FREE_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-700">
                  <span className="mt-0.5 text-gray-800 font-bold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/auth/signup"
              className="block w-full py-3 text-center text-sm font-bold uppercase tracking-widest border-2 border-gray-800 hover:bg-gray-50 transition-colors">
              Empezar gratis
            </Link>
          </div>

          {/* PREMIUM */}
          <div className="border-2 bg-gray-900 text-white p-8 relative">
            <div className="absolute top-4 right-4 text-xs font-bold uppercase tracking-widest px-3 py-1" style={{ background: '#8b0000' }}>
              Recomendado
            </div>
            <div className="border-b-2 border-gray-700 pb-6 mb-6">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">Plan</p>
              <h2 className="font-serif text-4xl font-bold mb-1">Premium</h2>
              <p className="text-3xl font-bold">4,99 € <span className="text-sm font-normal text-gray-400">/ mes</span></p>
              <p className="text-xs text-gray-500 mt-1">o 39,99 €/año (ahorra 20%)</p>
            </div>
            <ul className="space-y-3 mb-8">
              {PREMIUM_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                  <span className="mt-0.5 text-white font-bold">✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link href="/auth/signup?plan=premium"
              className="block w-full py-3 text-center text-sm font-bold uppercase tracking-widest bg-white text-gray-900 hover:bg-gray-100 transition-colors">
              Probar 7 días gratis →
            </Link>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16">
          <h2 className="font-serif text-3xl font-bold text-center mb-8">Preguntas frecuentes</h2>
          <div className="space-y-6">
            {[
              { q: '¿Puedo cancelar en cualquier momento?', a: 'Sí, sin penalizaciones. Si cancelas, conservas el acceso premium hasta el fin del período pagado.' },
              { q: '¿Cómo se genera el dossier?', a: 'Un modelo de IA lee la cobertura pública del día en los diarios seleccionados, redacta resúmenes neutros y describe el ángulo editorial de cada cabecera.' },
              { q: '¿Qué pasa si el dossier no llega?', a: 'Puedes consultarlo siempre en el archivo dentro de tu cuenta. También puedes contactarnos si no recibes el email.' },
              { q: '¿Los resúmenes son objetivos?', a: 'El resumen central busca ser neutro. Los "POV" de cada diario describen su enfoque habitual, no son juicios de valor del servicio.' },
            ].map(item => (
              <div key={item.q} className="border-t border-gray-300 pt-6">
                <h3 className="font-serif font-bold text-lg mb-2">{item.q}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
