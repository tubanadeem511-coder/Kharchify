export type Profile = {
  id: string
  display_name: string
  email: string
  created_at: string
  updated_at: string
}

export type Category = {
  id: string
  user_id: string
  name: string
  color: string
  icon: string
  created_at: string
  updated_at: string
}

export type Expense = {
  id: string
  user_id: string
  category_id: string
  title: string
  amount: number
  expense_date: string
  description: string | null
  created_at: string
  updated_at: string
}

type TableDefinition<
  Row,
  Insert,
  Update,
  Relationships extends object[] = [],
> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: Relationships
}

type CategoryOwnerRelationship = {
  foreignKeyName: 'expenses_category_owner_fkey'
  columns: ['category_id', 'user_id']
  isOneToOne: false
  referencedRelation: 'categories'
  referencedColumns: ['id', 'user_id']
}

export interface Database {
  public: {
    Tables: {
      profiles: TableDefinition<
        Profile,
        Pick<Profile, 'id' | 'display_name' | 'email'> &
          Partial<Pick<Profile, 'created_at' | 'updated_at'>>,
        Partial<Omit<Profile, 'id' | 'created_at'>>
      >
      categories: TableDefinition<
        Category,
        Pick<Category, 'user_id' | 'name'> &
          Partial<Pick<Category, 'id' | 'color' | 'icon' | 'created_at' | 'updated_at'>>,
        Partial<Omit<Category, 'id' | 'created_at'>>
      >
      expenses: TableDefinition<
        Expense,
        Pick<Expense, 'user_id' | 'category_id' | 'title' | 'amount'> &
          Partial<
            Pick<
              Expense,
              'id' | 'expense_date' | 'description' | 'created_at' | 'updated_at'
            >
          >,
        Partial<Omit<Expense, 'id' | 'created_at'> >,
        [CategoryOwnerRelationship]
      >
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

export type ExpenseInput = Pick<
  Expense,
  'category_id' | 'title' | 'amount' | 'expense_date' | 'description'
>
