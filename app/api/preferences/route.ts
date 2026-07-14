import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const FREE_NEWSPAPERS = ['lavanguardia', 'larazon', 'elpais', 'abc']
const ALL_NEWSPAPERS = ['lavanguardia', 'larazon', 'elpais', 'abc', 'elmundo', 'elespanol', 'publico', 'elcorreo', 'lavoz', 'ara']

const PreferencesSchema = z.object({
  newspapers: z.array(z.string()).min(1).max(10),
  format: z.enum(['html', 'simplified', 'plain']),
  delivery_hour: z.number().int().min(0).max(23),
  active: z.boolean(),
})

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { data } = await supabase
    .from('preferences')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return NextResponse.json(data)
}

export async function PUT(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // Verificar plan
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('plan')
    .eq('user_id', user.id)
    .single()

  const isPremium = subscription?.plan === 'premium'

  const body = await req.json()
  const parsed = PreferencesSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid data', details: parsed.error.issues }, { status: 400 })
  }

  let { newspapers, format, delivery_hour, active } = parsed.data

  // Restricciones free
  if (!isPremium) {
    newspapers = FREE_NEWSPAPERS           // Solo los 4 fijos
    format = 'html'                        // Solo HTML
    delivery_hour = 7                      // Solo 7:00 AM
  } else {
    // Validar periódicos permitidos para premium
    newspapers = newspapers.filter(n => ALL_NEWSPAPERS.includes(n))
    if (newspapers.length === 0) newspapers = FREE_NEWSPAPERS
  }

  const { error } = await supabase
    .from('preferences')
    .update({ newspapers, format, delivery_hour, active, updated_at: new Date().toISOString() })
    .eq('user_id', user.id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true, newspapers, format, delivery_hour, active })
}
