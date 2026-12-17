import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '../types/database'

let client: SupabaseClient<Database> | undefined

export function isSupabaseConfigured(): boolean {
  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = import.meta.env
  return Boolean(VITE_SUPABASE_URL?.trim() && VITE_SUPABASE_ANON_KEY?.trim())
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (client) {
    return client
  }

  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = import.meta.env

  if (!VITE_SUPABASE_URL?.trim() || !VITE_SUPABASE_ANON_KEY?.trim()) {
    throw new Error(
      'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable authentication.',
    )
  }

  let projectUrl: URL
  try {
    projectUrl = new URL(VITE_SUPABASE_URL)
  } catch {
    throw new Error('VITE_SUPABASE_URL must be a valid Supabase project URL.')
  }

  if (
    projectUrl.protocol !== 'https:' &&
    !['localhost', '127.0.0.1'].includes(projectUrl.hostname)
  ) {
    throw new Error('VITE_SUPABASE_URL must use HTTPS.')
  }

  client = createClient<Database>(
    projectUrl.toString(),
    VITE_SUPABASE_ANON_KEY.trim(),
    {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
    },
    },
  )
  return client
}
