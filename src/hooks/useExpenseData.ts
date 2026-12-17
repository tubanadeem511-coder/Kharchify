import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../contexts/useAuth'
import { getFriendlyDataError, loadExpenseData } from '../services/expenses'
import type { Category, Expense } from '../types/database'

interface ExpenseDataState {
  ownerId: string | null
  categories: Category[]
  expenses: Expense[]
  loading: boolean
  error: string | null
}

export function useExpenseData() {
  const { user } = useAuth()
  const userId = user?.id
  const [state, setState] = useState<ExpenseDataState>({
    ownerId: null,
    categories: [],
    expenses: [],
    loading: true,
    error: null,
  })

  const refresh = useCallback(
    async (showLoading = false) => {
      if (!userId) {
        setState({
          ownerId: null,
          categories: [],
          expenses: [],
          loading: false,
          error: null,
        })
        return
      }

      setState((current) => ({
        ...current,
        ownerId: userId,
        loading: showLoading || current.loading,
        error: null,
      }))

      try {
        const data = await loadExpenseData(userId)
        setState({
          ownerId: userId,
          ...data,
          loading: false,
          error: null,
        })
      } catch (error) {
        setState((current) => ({
          ...current,
          loading: false,
          error: getFriendlyDataError(
            error,
            'We could not load your expenses. Please try again.',
          ),
        }))
      }
    },
    [userId],
  )

  useEffect(() => {
    if (!userId) {
      return
    }

    let active = true
    void loadExpenseData(userId)
      .then((data) => {
        if (active) {
          setState({
            ownerId: userId,
            ...data,
            loading: false,
            error: null,
          })
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState((current) => ({
            ...current,
            ownerId: userId,
            loading: false,
            error: getFriendlyDataError(
              error,
              'We could not load your expenses. Please try again.',
            ),
          }))
        }
      })

    return () => {
      active = false
    }
  }, [userId])

  const isCurrentOwner = state.ownerId === userId

  return {
    categories: isCurrentOwner ? state.categories : [],
    expenses: isCurrentOwner ? state.expenses : [],
    loading: !isCurrentOwner || state.loading,
    error: isCurrentOwner ? state.error : null,
    refresh,
  }
}
