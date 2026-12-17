import { getSupabaseClient } from '../lib/supabase'
import type { Category, Expense, ExpenseInput } from '../types/database'

const pageSize = 500

export async function loadExpenseData(userId: string): Promise<{
  categories: Category[]
  expenses: Expense[]
}> {
  const supabase = getSupabaseClient()
  const [{ data: categories, error: categoriesError }, expenses] =
    await Promise.all([
      supabase
        .from('categories')
        .select('*')
        .eq('user_id', userId)
        .order('name', { ascending: true }),
      loadAllExpenses(userId),
    ])

  if (categoriesError) {
    throw categoriesError
  }

  return { categories, expenses }
}

async function loadAllExpenses(userId: string): Promise<Expense[]> {
  const supabase = getSupabaseClient()
  const expenses: Expense[] = []

  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('expense_date', { ascending: false })
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .range(offset, offset + pageSize - 1)

    if (error) {
      throw error
    }

    expenses.push(...data)
    if (data.length < pageSize) {
      return expenses
    }
  }
}

export async function createExpense(
  userId: string,
  input: ExpenseInput,
): Promise<Expense> {
  const { data, error } = await getSupabaseClient()
    .from('expenses')
    .insert({
      ...input,
      user_id: userId,
    })
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function updateExpense(
  userId: string,
  expenseId: string,
  input: ExpenseInput,
): Promise<Expense> {
  const { data, error } = await getSupabaseClient()
    .from('expenses')
    .update(input)
    .eq('id', expenseId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle()

  if (error) {
    throw error
  }
  if (!data) {
    throw new Error('Expense was not found or is no longer available.')
  }

  return data
}

export async function deleteExpense(
  userId: string,
  expenseId: string,
): Promise<void> {
  const { data, error } = await getSupabaseClient()
    .from('expenses')
    .delete()
    .eq('id', expenseId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle()

  if (error) {
    throw error
  }
  if (!data) {
    throw new Error('Expense was not found or is no longer available.')
  }
}

export async function createCategory(
  userId: string,
  name: string,
  color: string,
): Promise<Category> {
  const { data, error } = await getSupabaseClient()
    .from('categories')
    .insert({
      user_id: userId,
      name: name.trim(),
      color,
    })
    .select('*')
    .single()

  if (error) {
    throw error
  }

  return data
}

export async function renameCategory(
  userId: string,
  categoryId: string,
  name: string,
): Promise<Category> {
  const { data, error } = await getSupabaseClient()
    .from('categories')
    .update({ name: name.trim() })
    .eq('id', categoryId)
    .eq('user_id', userId)
    .select('*')
    .maybeSingle()

  if (error) {
    throw error
  }
  if (!data) {
    throw new Error('Category was not found or is no longer available.')
  }

  return data
}

export class CategoryInUseError extends Error {
  constructor() {
    super('This category is used by existing expenses.')
    this.name = 'CategoryInUseError'
  }
}

export async function deleteCategory(
  userId: string,
  categoryId: string,
): Promise<void> {
  const supabase = getSupabaseClient()
  const { count, error: countError } = await supabase
    .from('expenses')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('category_id', categoryId)

  if (countError) {
    throw countError
  }
  if (count && count > 0) {
    throw new CategoryInUseError()
  }

  const { data, error } = await supabase
    .from('categories')
    .delete()
    .eq('id', categoryId)
    .eq('user_id', userId)
    .select('id')
    .maybeSingle()

  if (error) {
    throw error
  }
  if (!data) {
    throw new Error('Category was not found or is no longer available.')
  }
}

export function getFriendlyDataError(
  error: unknown,
  fallback: string,
): string {
  if (error instanceof CategoryInUseError) {
    return 'This category still has expenses. Move or delete those expenses before removing it.'
  }

  const errorCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String(error.code)
      : ''
  const message =
    error instanceof Error ? error.message.toLocaleLowerCase() : ''

  if (errorCode === '23505') {
    return 'A category with this name already exists.'
  }
  if (
    message.includes('failed to fetch') ||
    message.includes('network') ||
    message.includes('fetch')
  ) {
    return 'We could not reach your expense data. Check your connection and try again.'
  }

  return fallback
}
