import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

export default async function ArchivoPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: editions } = await supabase
    .from('editions')
    .select('id, date, topics_count, newspapers_included, generated_at')
    .order('date', { ascending: false })
    .limit(30)

  return (
    <div className="min-h-screen" style={{ background: '#f4efe6' }}>
      <nav className="border-b-2 border-gray-800 px-6 py-4 bg-gray-900 text-white">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <Link href="/" className="font-masthead text-2xl">El Agregador</Link>
          <Link href="/dashboard" className="text-xs text-gray-400 hover:text-white uppercase tracking-wide">← Dashboard</Link>
        </div>
      </nav>

      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="text-center border-b-4 border-double border-gray-800 pb-4 mb-8">
          <h1 className="font-masthead text-4xl">Archivo</h1>
          <p className="italic text-gray-500 text-sm mt-1">Ediciones anteriores</p>
        </div>

        {editions && editions.length > 0 ? (
          <div className="space-y-1">
            {editions.map((ed, i) => (
              <a
                key={ed.id}
                href={`/api/edition/${ed.date}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex justify-between items-center bg-white border border-gray-200 px-5 py-4 hover:border-gray-400 transition-colors group"
              >
                <div>
                  <span className="font-serif font-bold group-hover:underline">
                    {formatDate(ed.date)}
                  </span>
                  <span className="ml-3 text-xs text-gray-400">
                    {ed.topics_count} temas · {(ed.newspapers_included || []).length} diarios
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {i === 0 && (
                    <span className="text-xs font-bold uppercase tracking-widest px-2 py-0.5 bg-gray-900 text-white">Hoy</span>
                  )}
                  <span className="text-gray-400 text-sm group-hover:text-gray-700">→</span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 border border-dashed border-gray-300">
            <p className="font-serif text-gray-500 italic text-lg">Aún no hay ediciones generadas.</p>
            <p className="text-sm text-gray-400 mt-2">El primer dossier llegará mañana a las 7:00 h.</p>
          </div>
        )}
      </div>
    </div>
  )
}
