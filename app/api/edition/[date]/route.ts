import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest, { params }: { params: { date: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.redirect(new URL('/auth/login', req.url))

  const { data: edition } = await supabase
    .from('editions')
    .select('content_html')
    .eq('date', params.date)
    .single()

  if (!edition) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return new NextResponse(edition.content_html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  })
}
