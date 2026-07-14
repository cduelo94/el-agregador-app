import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js'
import { generateDossier, formatDateLabel } from '@/lib/claude'

// Solo llamable desde el cron o con CRON_SECRET
export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('Authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createSupabaseAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const today = new Date().toISOString().split('T')[0] // "2026-05-22"

  // Comprobar si ya existe la edición de hoy
  const { data: existing } = await supabase
    .from('editions')
    .select('id')
    .eq('date', today)
    .maybeSingle()

  if (existing) {
    return NextResponse.json({ ok: true, message: 'Edition already exists', date: today })
  }

  // Contar ediciones previas para el número
  const { count } = await supabase
    .from('editions')
    .select('*', { count: 'exact', head: true })

  const editionNumber = (count || 0) + 1
  const dateLabel = formatDateLabel(new Date())

  // Generar con Claude (periódicos base del plan free)
  const html = await generateDossier({
    date: today,
    dateLabel,
    newspapers: ['lavanguardia', 'larazon', 'elpais', 'abc'],
    format: 'html',
    editionNumber,
  })

  // Guardar en Supabase
  const { error } = await supabase.from('editions').insert({
    date: today,
    content_html: html,
    topics_count: 8,
    newspapers_included: ['lavanguardia', 'larazon', 'elpais', 'abc'],
    generation_notes: `Generated automatically. Edition #${editionNumber}`,
  })

  if (error) throw new Error(`Supabase insert error: ${error.message}`)

  return NextResponse.json({ ok: true, date: today, edition: editionNumber })
}
