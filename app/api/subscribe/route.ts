import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createCheckoutSession, createBillingPortalSession } from '@/lib/stripe'

export async function POST(req: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { action } = await req.json()

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('plan, stripe_customer_id')
    .eq('user_id', user.id)
    .single()

  if (action === 'upgrade') {
    const session = await createCheckoutSession(user.id, user.email!)
    return NextResponse.json({ url: session.url })
  }

  if (action === 'portal' && subscription?.stripe_customer_id) {
    const session = await createBillingPortalSession(subscription.stripe_customer_id)
    return NextResponse.json({ url: session.url })
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
}
