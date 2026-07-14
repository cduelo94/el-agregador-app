import { NextRequest, NextResponse } from 'next/server'

// Vercel Cron — ejecutar cada hora entre 6 y 23h
// vercel.json: { "crons": [{ "path": "/api/cron", "schedule": "0 5-22 * * *" }] }
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('Authorization')
  // Vercel Cron envía CRON_SECRET en el header
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL!
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${process.env.CRON_SECRET}`,
  }

  const currentHour = new Date().getUTCHours() + 1 // UTC+1

  // A las 6:00h (hora España) generamos la edición del día
  if (currentHour === 6) {
    const genRes = await fetch(`${baseUrl}/api/generate`, { method: 'POST', headers })
    if (!genRes.ok) {
      const err = await genRes.json()
      console.error('Generate failed:', err)
      return NextResponse.json({ error: 'Generation failed', detail: err }, { status: 500 })
    }
    console.log('Edition generated:', await genRes.json())
  }

  // Cada hora enviamos a los usuarios programados para esa hora
  const sendRes = await fetch(`${baseUrl}/api/send-digest`, { method: 'POST', headers })
  const sendResult = await sendRes.json()
  console.log(`Send result for hour ${currentHour}:`, sendResult)

  return NextResponse.json({ ok: true, hour: currentHour, send: sendResult })
}
