import type { AuthError } from '@supabase/supabase-js'
import { getSupabaseClient } from '../lib/supabase'
import type { SignUpInput, SignUpResult } from '../types/auth'

export async function signUp({
  fullName,
  email,
  password,
}: SignUpInput): Promise<SignUpResult> {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  if (error) {
    throw error
  }

  return { requiresEmailConfirmation: !data.session }
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    throw error
  }
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })

  if (error) {
    throw error
  }
}

export async function updatePassword(password: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.updateUser({ password })

  if (error) {
    throw error
  }
}

export function getFriendlyAuthError(error: unknown, fallback: string): string {
  const message =
    error instanceof Error ? error.message.toLocaleLowerCase() : ''

  if (
    message.includes('v_supabase_url') ||
    message.includes('supabase project url') ||
    message.includes('supabase is not configured')
  ) {
    return 'Authentication is not configured yet. Add the Supabase project URL and publishable key to .env.local, then restart the app.'
  }

  if (
    message.includes('failed to fetch') ||
    message.includes('network') ||
    message.includes('fetch')
  ) {
    return 'We could not reach the authentication service. Check your connection and try again.'
  }

  if (message.includes('invalid login credentials')) {
    return 'The email or password is incorrect. Check your details and try again.'
  }

  if (message.includes('email not confirmed')) {
    return 'Please confirm your email address using the link we sent you.'
  }

  if (
    message.includes('already registered') ||
    message.includes('user already exists')
  ) {
    return 'An account with this email already exists. Try signing in instead.'
  }

  if (message.includes('password should be at least')) {
    return 'Choose a password with at least 8 characters.'
  }

  if (message.includes('rate limit') || message.includes('too many requests')) {
    return 'Too many attempts. Please wait a little while before trying again.'
  }

  if (message.includes('redirect') || message.includes('not allowed')) {
    return 'This app URL is not allowed for authentication redirects. Check your Supabase URL settings.'
  }

  if (isAuthError(error) && message.includes('signup is disabled')) {
    return 'New account registration is currently unavailable.'
  }

  return fallback
}

function isAuthError(error: unknown): error is AuthError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    'message' in error
  )
}
