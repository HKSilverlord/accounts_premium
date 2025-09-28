import { NextResponse } from 'next/server'
import { getSupabaseAdmin, SUPABASE_CLICKS_TABLE } from '@/lib/supabase'

type Platform = 'zalo' | 'messenger'

const ALLOWED_PLATFORMS: Platform[] = ['zalo', 'messenger']

function normalizePlatform(value: unknown): Platform | null {
  if (typeof value !== 'string') return null
  const normalized = value.toLowerCase()
  return ALLOWED_PLATFORMS.includes(normalized as Platform) ? (normalized as Platform) : null
}

function normalizeProductId(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length ? trimmed : null
}

function resolveTimestamp(value: unknown): string {
  if (typeof value === 'string' || value instanceof Date) {
    const parsed = new Date(value)
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString()
    }
  }
  return new Date().toISOString()
}

function resolveIpAddress(req: Request): string | null {
  const forwarded = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip')
  if (!forwarded) return null
  const first = forwarded.split(',')[0]?.trim()
  return first || null
}

export async function POST(req: Request) {
  let body: unknown

  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON payload.' }, { status: 400 })
  }

  const productId = normalizeProductId((body as Record<string, unknown>).productId)
  const platform = normalizePlatform((body as Record<string, unknown>).platform)
  const clickedAt = resolveTimestamp((body as Record<string, unknown>).timestamp)

  if (!productId || !platform) {
    return NextResponse.json({ ok: false, error: 'Missing or invalid productId/platform.' }, { status: 400 })
  }

  const supabase = getSupabaseAdmin()
  if (!supabase) {
    return NextResponse.json({ ok: true, stored: false, reason: 'Supabase not configured' })
  }

  const { error } = await supabase.from(SUPABASE_CLICKS_TABLE).insert({
    product_id: productId,
    platform,
    clicked_at: clickedAt,
    user_agent: req.headers.get('user-agent') ?? null,
    referer: req.headers.get('referer') ?? null,
    ip_address: resolveIpAddress(req),
  })

  if (error) {
    console.error('Failed to persist click event', error)
    return NextResponse.json({ ok: false, error: 'Failed to persist click event.' }, { status: 500 })
  }

  return NextResponse.json({ ok: true, stored: true })
}
