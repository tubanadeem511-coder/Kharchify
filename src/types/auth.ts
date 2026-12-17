import type { User } from '@supabase/supabase-js'

export interface AuthContextValue {
  user: User | null
  loading: boolean
  configurationError: string | null
  signOut: () => Promise<void>
}

export interface SignUpInput {
  fullName: string
  email: string
  password: string
}

export interface SignUpResult {
  requiresEmailConfirmation: boolean
}
