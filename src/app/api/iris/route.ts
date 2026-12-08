import { NextRequest, NextResponse } from 'next/server'

// Iris download gate.
//
// The zip itself is not served by this site. The address is pushed to Kit,
// which sends the form's incentive email; that email carries the confirmation
// link, and the form's after-confirming redirect hands over the download.
//
// Kit needs two calls: create the subscriber, then add them to the form named
// by KIT_IRIS_FORM_ID. Adding to a double opt-in form is what triggers the
// incentive email, so the form must have auto-confirm off.
//
// Kit answers 201 when the address is new to the form and 200 when it is
// already on it. It does not send the incentive email a second time, so an
// existing subscriber is told where the earlier email is instead of being
// left waiting for one that will not arrive.

// A byte-order mark or stray whitespace in either value would break the auth
// header and the form URL, so both are stripped before use.
const KIT_API_KEY = process.env.KIT_API_KEY?.replace(/^\uFEFF/, '').trim()
const KIT_IRIS_FORM_ID = process.env.KIT_IRIS_FORM_ID?.replace(/^\uFEFF/, '').trim()

const RATE_LIMIT_MS = 60 * 1000
const lastHitByIp = new Map<string, number>()

function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}

async function addToIrisForm(email: string): Promise<'added' | 'already'> {
  const headers = {
    'Content-Type': 'application/json',
    'X-Kit-Api-Key': KIT_API_KEY as string,
  }

  const created = await fetch('https://api.kit.com/v4/subscribers', {
    method: 'POST',
    headers,
    body: JSON.stringify({ email_address: email }),
  })

  if (!created.ok) {
    throw new Error('Kit create responded ' + created.status)
  }

  // Kit only adds an existing subscriber to a form, so this comes second.
  const added = await fetch(
    'https://api.kit.com/v4/forms/' + KIT_IRIS_FORM_ID + '/subscribers',
    {
      method: 'POST',
      headers,
      body: JSON.stringify({ email_address: email }),
    }
  )

  if (added.status === 201) return 'added'
  if (added.ok) return 'already'

  // 422 means the form is archived, deleted or restricted and accepts nobody.
  throw new Error('Kit form add responded ' + added.status)
}

export async function POST(req: NextRequest) {
  try {
    // Simple per-IP throttle: 1 request per minute per IP.
    const ip = clientIp(req)
    const now = Date.now()
    const last = lastHitByIp.get(ip) || 0
    if (now - last < RATE_LIMIT_MS) {
      return NextResponse.json(
        { error: 'That was just sent. Give it a minute before trying again.' },
        { status: 429 }
      )
    }
    lastHitByIp.set(ip, now)
    // Keep the map bounded.
    if (lastHitByIp.size > 1000) {
      for (const [k, v] of lastHitByIp) {
        if (now - v > 10 * 60 * 1000) lastHitByIp.delete(k)
      }
    }

    const body = await req.json()
    const { email, _hp } = body

    // Server-side honeypot check: silently accept so bots learn nothing.
    if (_hp) {
      return NextResponse.json({ ok: true, message: 'Check your inbox to confirm.' })
    }

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 })
    }

    const cleanEmail = email.trim().toLowerCase().slice(0, 200)

    if (!KIT_API_KEY || !KIT_IRIS_FORM_ID) {
      console.error('Missing KIT_API_KEY or KIT_IRIS_FORM_ID')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    const result = await addToIrisForm(cleanEmail)

    if (result === 'already') {
      return NextResponse.json({
        ok: true,
        already: true,
        message:
          'You are already on the list, so no new email is coming. The download link is in the one we sent before, spam folder included.',
      })
    }

    return NextResponse.json({
      ok: true,
      message: 'Check your inbox and confirm to get the download.',
    })
  } catch (error) {
    console.error('Iris signup error:', error)
    return NextResponse.json(
      { error: 'Could not send the download right now. Try again, or email contact@blockframe.cloud.' },
      { status: 500 }
    )
  }
}
