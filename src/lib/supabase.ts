import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.SUPABASE_URL
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY

export const SUPABASE_CLICKS_TABLE = process.env.SUPABASE_CLICKS_TABLE || 'click_events'

let adminClient: SupabaseClient | null | undefined

export function getSupabaseAdmin(): SupabaseClient | null {
  if (adminClient !== undefined) return adminClient
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    adminClient = null
    return adminClient
  }

  adminClient = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  return adminClient
}
