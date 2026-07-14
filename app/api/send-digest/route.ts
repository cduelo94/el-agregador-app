import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseAdminClient } from '@supabase/supabase-js'
import { sendDigestEmail } from '@/lib/resend'
import { generateDossier, formatDateLabel, NEWSPAPER_CONFIG } from '@/lib/claude'
import { formatDate } from '@/lib/utils'

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('Authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createSupabaseAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )

  const today = new Date().toISOString().split('T')[0]
  const currentHour = new Date().getUTCHours() + 1 // Spain is UTC+1 (aprox)

  // Obtener la edición base de hoy
  const { data: edition } = await supabase
    .from('editions')
    .select('*')
    .eq('date', today)
    .maybeSingle()

  if (!edition) {
    return NextResponse.json({ error: 'No edition found for today' }, { status: 404 })
  }

  // Obtener usuarios activos que deben recibir el email esta hora
  // JOIN: profiles + preferences + subscriptions
  const { data: users } = await supabase
    .from('preferences')
    .select(`
      user_id,
      newspapers,
      format,
      delivery_hour,
      profiles!inner(email),
      subscriptions!inner(plan, status)
    `)
    .eq('active', true)
    .eq('delivery_hour', currentHour)
    .eq('subscriptions.status', 'active')

  if (!users || users.length === 0) {
    return NextResponse.json({ ok: true, sent: 0, message: `No users scheduled for hour ${currentHour}` })
  }

  let sent = 0
  let failed = 0
  const dateLabel = formatDate(today)

  for (const user of users) {
    const profile = (Array.isArray(user.profiles) ? user.profiles[0] : user.profiles) as { email: string }
    const subscription = (Array.isArray(user.subscriptions) ? user.subscriptions[0] : user.subscriptions) as { plan: string; status: string }
    const isPremium = subscription.plan === 'premium'

    try {
      let htmlToSend = edition.content_html

      // Si el usuario premium tiene periódicos diferentes a los estándar, generar versión personalizada
      const defaultNewspapers = ['lavanguardia', 'larazon', 'elpais', 'abc']
      const userNewspapers: string[] = user.newspapers || defaultNewspapers
      const needsCustomGeneration = isPremium &&
        (userNewspapers.length !== defaultNewspapers.length ||
         !userNewspapers.every((n: string) => defaultNewspapers.includes(n)))

      if (needsCustomGeneration) {
        htmlToSend = await generateDossier({
          date: today,
          dateLabel,
          newspapers: userNewspapers,
          format: user.format || 'html',
        })
      }

      // Versión simplificada para premium
      if (isPremium && user.format === 'simplified') {
        // Simplificar: quitar columnas, layout más limpio
        htmlToSend = htmlToSend
          .replace(/column-count: 2;/g, 'column-count: 1;')
          .replace(/grid-template-columns: 1fr 1fr;/g, 'grid-template-columns: 1fr;')
          .replace(/font-size: 78px;/g, 'font-size: 48px;')
      }

      const { data: resendData, error: resendError } = await sendDigestEmail({
        to: profile.email,
        date: dateLabel,
        htmlContent: htmlToSend,
        format: (isPremium ? user.format : 'html') as 'html' | 'simplified' | 'plain',
      })

      if (resendError) throw new Error(resendError.message)

      await supabase.from('email_log').insert({
        user_id: user.user_id,
        edition_date: today,
        status: 'sent',
        resend_id: (resendData as { id?: string })?.id,
      })

      sent++
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      await supabase.from('email_log').insert({
        user_id: user.user_id,
        edition_date: today,
        status: 'failed',
        error_message: message,
      })
      failed++
    }
  }

  return NextResponse.json({ ok: true, sent, failed, date: today, hour: currentHour })
}
