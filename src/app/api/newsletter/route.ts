import { NextRequest, NextResponse } from 'next/server'
import { Client } from '@notionhq/client'

// Newsletter signup from the blog sidebar.
//
// Writes into the existing Leads database (NOTION_LEADS_DB_ID) with
// Source = "Blog" so signups are separable from contact-form leads without a
// new database. Reuses the Leads schema exactly:
//   Name (title), Email (rich_text), 'Project description' (rich_text),
//   Date (date), Source (select), Status (select).
// If NOTION_NEWSLETTER_DB_ID is set, it wins — lets Sergeo split the stream
// later by creating a dedicated database and adding the env var in Vercel.
//
// After the Notion write, the address is also pushed to Kit (KIT_API_KEY), which
// is what actually sends the newsletters. Kit needs two calls: create the
// subscriber, then add them to the form named by KIT_FORM_ID so the opt-in is
// recorded there. Without KIT_FORM_ID only the first call runs. A Kit failure
// never fails the signup: the address is already safe in Notion, and the visitor
// should not see an error.

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
})

const LEADS_DB_ID = process.env.NOTION_LEADS_DB_ID
const NEWSLETTER_DB_ID = process.env.NOTION_NEWSLETTER_DB_ID
// A byte-order mark or stray whitespace in either value would break the auth
// header and the form URL, so both are stripped before use.
const KIT_API_KEY = process.env.KIT_API_KEY?.replace(/^\uFEFF/, '').trim()
const KIT_FORM_ID = process.env.KIT_FORM_ID?.replace(/^\uFEFF/, '').trim()

const RATE_LIMIT_MS = 60 * 1000
const lastHitByIp = new Map<string, number>()

function clientIp(req: NextRequest): string {
  return (
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown'
  )
}

async function addToKit(email: string, category?: string): Promise<void> {
  if (!KIT_API_KEY) return

  const headers = {
    'Content-Type': 'application/json',
    'X-Kit-Api-Key': KIT_API_KEY,
  }

  const created = await fetch('https://api.kit.com/v4/subscribers', {
    method: 'POST',
    headers,
    body: JSON.stringify({ email_address: email }),
  })

  if (!created.ok) {
    throw new Error(`Kit create responded ${created.status}`)
  }

  if (KIT_FORM_ID) {

    // Kit only adds an existing subscriber to a form, so this comes second.
    const added = await fetch(`https://api.kit.com/v4/forms/${KIT_FORM_ID}/subscribers`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ email_address: email }),
    })

    if (!added.ok) {
      throw new Error(`Kit form add responded ${added.status}`)
    }
  }

  if (category) {
    await tagInKit(email, category, headers)
  }
}

// Tag the subscriber with the blog category they signed up from, so the list
// shows which topics bring emails. Kit tags are addressed by numeric id, so
// find the tag by name first and create it when missing. Any failure here is
// logged by the caller and never fails the signup.
async function tagInKit(
  email: string,
  category: string,
  headers: Record<string, string>
): Promise<void> {
  const tagName = `blog-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`

  const listed = await fetch('https://api.kit.com/v4/tags', { headers })
  if (!listed.ok) throw new Error(`Kit tag list responded ${listed.status}`)
  const listBody = await listed.json().catch(() => ({}))
  const tags: Array<{ id: number; name: string }> = Array.isArray(listBody.tags)
    ? listBody.tags
    : []
  let tagId = tags.find((t) => t.name?.toLowerCase() === tagName)?.id

  if (!tagId) {
    const created = await fetch('https://api.kit.com/v4/tags', {
      method: 'POST',
      headers,
      body: JSON.stringify({ name: tagName }),
    })
    if (!created.ok) throw new Error(`Kit tag create responded ${created.status}`)
    const createBody = await created.json().catch(() => ({}))
    tagId = createBody.tag?.id ?? createBody.id
  }

  if (!tagId) throw new Error('Kit tag id missing')

  const tagged = await fetch(`https://api.kit.com/v4/tags/${tagId}/subscribers`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ email_address: email }),
  })
  if (!tagged.ok) throw new Error(`Kit tag add responded ${tagged.status}`)
}

export async function POST(req: NextRequest) {
  try {
    if (!LEADS_DB_ID && !NEWSLETTER_DB_ID) {
      console.error('Missing NOTION_LEADS_DB_ID and NOTION_NEWSLETTER_DB_ID')
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 })
    }

    // Simple per-IP throttle: 1 signup per minute per IP.
    const ip = clientIp(req)
    const now = Date.now()
    const last = lastHitByIp.get(ip) || 0
    if (now - last < RATE_LIMIT_MS) {
      return NextResponse.json({ error: 'Too many requests. Try again shortly.' }, { status: 429 })
    }
    lastHitByIp.set(ip, now)
    // Keep the map bounded.
    if (lastHitByIp.size > 1000) {
      for (const [k, v] of lastHitByIp) {
        if (now - v > 10 * 60 * 1000) lastHitByIp.delete(k)
      }
    }

    const body = await req.json()
    const { email, _hp, postSlug, category } = body

    // Optional attribution from the post page form. Untrusted input: keep
    // only short plain strings, drop anything else.
    const cleanSlug =
      typeof postSlug === 'string' && /^[a-z0-9-]+$/.test(postSlug.trim())
        ? postSlug.trim().slice(0, 120)
        : undefined
    const cleanCategory =
      typeof category === 'string' && /^[A-Za-z0-9 ]+$/.test(category.trim())
        ? category.trim().slice(0, 40)
        : undefined

    // Server-side honeypot check: silently accept so bots learn nothing.
    if (_hp) {
      return NextResponse.json({ ok: true, message: "You're on the list." })
    }

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 })
    }

    const cleanEmail = email.trim().toLowerCase().slice(0, 200)
    const today = new Date().toISOString().split('T')[0]

    if (NEWSLETTER_DB_ID) {
      // Dedicated newsletter database: minimal schema, Name = email.
      await notion.pages.create({
        parent: { database_id: NEWSLETTER_DB_ID },
        properties: {
          Name: { title: [{ type: 'text', text: { content: cleanEmail } }] },
          Email: { rich_text: [{ type: 'text', text: { content: cleanEmail } }] },
          Date: { date: { start: today } },
          Status: { select: { name: 'Subscribed' } },
        },
      })
    } else {
      // Leads database with Source = "Blog".
      await notion.pages.create({
        parent: { database_id: LEADS_DB_ID! },
        properties: {
          Name: {
            title: [{ type: 'text', text: { content: `Newsletter: ${cleanEmail}` } }],
          },
          Email: {
            rich_text: [{ type: 'text', text: { content: cleanEmail } }],
          },
          'Project description': {
            rich_text: [
              { type: 'text', text: { content: `Blog newsletter signup on ${today}${cleanSlug ? ` from /blog/${cleanSlug}` : ''}${cleanCategory ? ` (${cleanCategory})` : ''}` } },
            ],
          },
          Date: { date: { start: today } },
          Source: { select: { name: 'Blog' } },
          Status: { select: { name: 'New' } },
        },
      })
    }

    try {
      await addToKit(cleanEmail, cleanCategory)
    } catch (error) {
      console.error('Kit subscriber sync failed:', error)
    }

    return NextResponse.json({
      ok: true,
      message: "You're on the list. Watch your inbox.",
    })
  } catch (error) {
    console.error('Newsletter signup error:', error)
    return NextResponse.json(
      { error: 'Could not subscribe right now. Try again.' },
      { status: 500 }
    )
  }
}
