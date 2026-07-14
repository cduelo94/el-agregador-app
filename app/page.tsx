import Link from 'next/link'

const SAMPLE_TOPICS = [
  { section: 'Política', title: 'El Congreso debate la reforma del modelo de financiación autonómica' },
  { section: 'Economía', title: 'El IBEX-35 alcanza máximos históricos respaldado por el sector bancario' },
  { section: 'Internacional', title: 'La UE adopta nuevas medidas de seguridad energética ante el invierno' },
  { section: 'Cataluña', title: 'La Generalitat aprueba el presupuesto con apoyo de los partidos del arco parlamentario' },
  { section: 'Cultura', title: 'El Reina Sofía inaugura la mayor retrospectiva de Miró en cuatro décadas' },
]

const NEWSPAPERS = [
  { name: 'La Vanguardia', color: '#1c3d7c', initial: 'LV' },
  { name: 'La Razón',      color: '#c8102e', initial: 'LR' },
  { name: 'El País',       color: '#0063a5', initial: 'EP' },
  { name: 'ABC',           color: '#d8232a', initial: 'AB' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: '#f4efe6' }}>
      {/* ── MASTHEAD ── */}
      <header className="border-b-4 border-double border-gray-800 px-6 py-6 text-center" style={{ borderColor: '#2a2a2a' }}>
        <div className="max-w-5xl mx-auto">
          <div className="flex justify-between text-xs uppercase tracking-widest text-gray-500 border-b border-gray-700 pb-2 mb-3">
            <span>Agregador de prensa · España</span>
            <span>Desde 2026</span>
            <span>La prensa de hoy, en tu bandeja</span>
          </div>
          <h1 className="font-masthead text-7xl md:text-8xl text-gray-900 mb-1">El Agregador</h1>
          <p className="italic text-sm tracking-[0.3em] uppercase text-gray-500">
            — Cuatro cabeceras, una mirada —
          </p>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="max-w-5xl mx-auto px-6 py-14">
        <div className="grid md:grid-cols-5 gap-10 items-start">
          {/* Lead text */}
          <div className="md:col-span-3">
            <p className="text-xs uppercase tracking-widest font-bold mb-3" style={{ color: '#8b0000' }}>
              Apertura · La propuesta
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-5 text-gray-900">
              Cada mañana, los temas del día resumidos y contrastados desde cuatro ángulos editoriales distintos
            </h2>
            <p className="text-lg text-gray-600 italic mb-6 leading-relaxed">
              Deja de abrir cuatro pestañas distintas. Recibe un dossier diario con los temas más relevantes
              de la prensa española, con resumen neutro y el enfoque de cada cabecera.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/auth/signup"
                className="inline-block px-8 py-3 text-sm font-bold uppercase tracking-widest text-white text-center transition-opacity hover:opacity-90"
                style={{ background: '#1a1a1a', letterSpacing: '0.15em' }}
              >
                Suscribirme gratis
              </Link>
              <Link
                href="/pricing"
                className="inline-block px-8 py-3 text-sm font-bold uppercase tracking-widest text-center border-2 transition-colors hover:bg-gray-100"
                style={{ borderColor: '#2a2a2a', color: '#1a1a1a', letterSpacing: '0.15em' }}
              >
                Ver planes
              </Link>
            </div>
          </div>

          {/* Sample */}
          <div className="md:col-span-2">
            <div className="border border-gray-300 bg-white p-5 shadow-sm">
              <p className="text-xs uppercase tracking-widest text-gray-400 mb-3 border-b pb-2">
                Muestra de hoy
              </p>
              {SAMPLE_TOPICS.map((t, i) => (
                <div key={i} className={`py-3 ${i < SAMPLE_TOPICS.length - 1 ? 'border-b border-dashed border-gray-200' : ''}`}>
                  <p className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: '#8b0000' }}>{t.section}</p>
                  <p className="font-serif text-sm leading-snug text-gray-800">{t.title}</p>
                </div>
              ))}
              <p className="text-xs text-gray-400 mt-4 pt-3 border-t italic text-center">
                + 3 temas más · POV de los 4 diarios
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── DIVIDER ── */}
      <div className="max-w-5xl mx-auto px-6">
        <hr className="border-t-2 border-gray-800" />
      </div>

      {/* ── CÓMO FUNCIONA ── */}
      <section className="max-w-5xl mx-auto px-6 py-14">
        <h2 className="font-serif text-3xl font-bold text-center mb-2">Cómo funciona</h2>
        <p className="text-center text-gray-500 text-sm uppercase tracking-widest mb-10">Simple y automático</p>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { n: '1', title: 'Te registras', body: 'Creas una cuenta gratuita y empiezas a recibir el dossier al día siguiente. Sin tarjeta.' },
            { n: '2', title: 'El dossier llega solo', body: 'Cada mañana a las 7h, Claude lee la prensa del día, redacta resúmenes neutros y envía el email.' },
            { n: '3', title: 'Premium si quieres más', body: 'Elige qué diarios incluir, cambia el formato y fija la hora de entrega que mejor te convenga.' },
          ].map(step => (
            <div key={step.n} className="border-t-4 pt-5" style={{ borderColor: '#2a2a2a' }}>
              <span className="font-masthead text-5xl text-gray-200">{step.n}</span>
              <h3 className="font-serif text-xl font-bold mt-2 mb-2">{step.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CABECERAS ── */}
      <section className="max-w-5xl mx-auto px-6 pb-14">
        <hr className="border-t-2 border-gray-800 mb-10" />
        <h2 className="font-serif text-3xl font-bold text-center mb-2">Las cabeceras del dossier</h2>
        <p className="text-center text-gray-500 text-sm uppercase tracking-widest mb-8">Gratis · premium añade más</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {NEWSPAPERS.map(n => (
            <div key={n.name} className="border border-gray-200 bg-white p-4 text-center shadow-sm">
              <div className="w-10 h-10 rounded mx-auto mb-3 flex items-center justify-center text-white text-xs font-bold"
                style={{ background: n.color }}>
                {n.initial}
              </div>
              <p className="font-serif font-bold text-sm">{n.name}</p>
            </div>
          ))}
        </div>
        <p className="text-center text-xs text-gray-400 mt-4 italic">
          Premium: + El Mundo, El Español, Público, prensa regional
        </p>
      </section>

      {/* ── CTA ── */}
      <section className="py-14 border-t-4 border-double text-center" style={{ borderColor: '#2a2a2a' }}>
        <h2 className="font-masthead text-5xl text-gray-900 mb-4">El Agregador</h2>
        <p className="italic text-gray-500 mb-8 text-lg">Gratis para siempre en el plan básico.</p>
        <Link
          href="/auth/signup"
          className="inline-block px-10 py-4 text-sm font-bold uppercase tracking-widest text-white transition-opacity hover:opacity-90"
          style={{ background: '#1a1a1a', letterSpacing: '0.2em' }}
        >
          Empezar gratis →
        </Link>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-gray-300 py-8 text-center text-xs text-gray-400">
        <p className="font-serif italic">El Agregador · Cuatro cabeceras, una lectura</p>
        <div className="flex justify-center gap-6 mt-3">
          <Link href="/pricing" className="hover:text-gray-700">Precios</Link>
          <Link href="/auth/login" className="hover:text-gray-700">Iniciar sesión</Link>
          <a href="mailto:hola@elagregador.es" className="hover:text-gray-700">Contacto</a>
        </div>
      </footer>
    </div>
  )
}
