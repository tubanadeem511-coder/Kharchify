import {
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'
import type { User } from '@supabase/supabase-js'
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabase'
import { getFriendlyAuthError } from '../services/auth'
import type { AuthContextValue } from '../types/auth'
import { AuthContext } from './auth-context'

const initialConfigurationError = isSupabaseConfigured()
  ? null
  : 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.local to enable authentication.'

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(initialConfigurationError === null)
  const [configurationError, setConfigurationError] = useState<string | null>(
    initialConfigurationError,
  )

  useEffect(() => {
    if (initialConfigurationError) {
      return
    }

    let active = true
    let subscription: { unsubscribe: () => void } | undefined

    async function initializeSession() {
      await Promise.resolve()
      if (!active) {
        return
      }

      try {
        const supabase = getSupabaseClient()
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (active) {
            setUser(session?.user ?? null)
            setLoading(false)
          }
        })
        subscription = data.subscription

        const { data: sessionData, error } = await supabase.auth.getSession()
        if (!active) {
          return
        }
        if (error) {
          setConfigurationError(
            getFriendlyAuthError(
              error,
              'We could not restore your session. Please sign in again.',
            ),
          )
        }
        setUser(sessionData.session?.user ?? null)
      } catch (error) {
        if (active) {
          setConfigurationError(
            getFriendlyAuthError(
              error,
              'Authentication is temporarily unavailable. Please try again later.',
            ),
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void initializeSession()
    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configurationError,
      async signOut() {
        try {
          const { error } = await getSupabaseClient().auth.signOut()
          if (error) {
            throw error
          }
        } catch (error) {
          throw new Error(
            getFriendlyAuthError(error, 'We could not sign you out. Try again.'),
          )
        }
      },
    }),
    [user, loading, configurationError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
