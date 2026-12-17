import { Check, LoaderCircle, Pencil, Plus, Tag, Trash2, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { Category } from '../../types/database'
import {
  createCategory,
  deleteCategory,
  getFriendlyDataError,
  renameCategory,
} from '../../services/expenses'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { FormFeedback } from '../auth/FormFeedback'

interface CategoryManagerProps {
  userId: string
  categories: Category[]
  onChanged: () => Promise<void>
  onNotify: (message: string) => void
  dataUnavailable?: boolean
}

const defaultColor = '#10B981'

export function CategoryManager({
  userId,
  categories,
  onChanged,
  onNotify,
  dataUnavailable = false,
}: CategoryManagerProps) {
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newColor, setNewColor] = useState(defaultColor)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [deleteError, setDeleteError] = useState('')

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    const name = newName.trim()
    if (!name || name.length > 60) {
      setError('Enter a category name between 1 and 60 characters.')
      return
    }

    setBusy(true)
    try {
      await createCategory(userId, name, newColor)
      setNewName('')
      setNewColor(defaultColor)
      setAdding(false)
      await onChanged()
      onNotify(`“${name}” category added.`)
    } catch (saveError) {
      setError(
        getFriendlyDataError(
          saveError,
          'We could not add this category. Please try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingId) {
      return
    }

    setError('')
    const name = editingName.trim()
    if (!name || name.length > 60) {
      setError('Enter a category name between 1 and 60 characters.')
      return
    }

    setBusy(true)
    try {
      await renameCategory(userId, editingId, name)
      setEditingId(null)
      await onChanged()
      onNotify('Category name updated.')
    } catch (saveError) {
      setError(
        getFriendlyDataError(
          saveError,
          'We could not rename this category. Please try again.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) {
      return
    }

    setBusy(true)
    setDeleteError('')
    try {
      await deleteCategory(userId, deleteTarget.id)
      const deletedName = deleteTarget.name
      setDeleteTarget(null)
      await onChanged()
      onNotify(`“${deletedName}” category deleted.`)
    } catch (deleteFailure) {
      setDeleteError(
        getFriendlyDataError(
          deleteFailure,
          'We could not delete this category. It may still be linked to expenses.',
        ),
      )
    } finally {
      setBusy(false)
    }
  }

  function startEditing(category: Category) {
    setError('')
    setEditingId(category.id)
    setEditingName(category.name)
    setAdding(false)
  }

  return (
    <section
      className="rounded-2xl border border-white/[0.08] bg-surface"
      id="categories"
    >
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-lg font-medium tracking-[-0.025em] text-foreground">
            Categories
          </h2>
          <p className="mt-1 text-xs text-muted">
            {categories.length} {categories.length === 1 ? 'category' : 'categories'}
          </p>
        </div>
        <button
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-emerald/20 bg-emerald/[0.06] px-3.5 text-sm font-medium text-emerald transition-colors hover:bg-emerald/[0.12]"
          disabled={busy || dataUnavailable}
          onClick={() => {
            setError('')
            setEditingId(null)
            setAdding((current) => !current)
          }}
          type="button"
        >
          <Plus aria-hidden="true" size={16} />
          Add category
        </button>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {error && <FormFeedback kind="error" message={error} />}

        {adding && (
          <form
            className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-background/50 p-4 sm:flex-row sm:items-end"
            onSubmit={handleAdd}
          >
            <label className="min-w-0 flex-1 space-y-2 text-sm font-medium text-foreground/90">
              Category name
              <input
                autoFocus
                className="h-11 w-full rounded-lg border border-white/10 bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted/55 focus:border-emerald/60"
                maxLength={60}
                onChange={(event) => setNewName(event.target.value)}
                placeholder="e.g. Groceries"
                required
                value={newName}
              />
            </label>
            <label className="flex h-11 items-center gap-2 rounded-lg border border-white/10 bg-background px-3 text-xs text-muted">
              Accent
              <input
                aria-label="Category color"
                className="size-6 cursor-pointer rounded border-0 bg-transparent p-0"
                onChange={(event) => setNewColor(event.target.value)}
                type="color"
                value={newColor}
              />
            </label>
            <div className="flex gap-2">
              <button
                aria-label="Cancel adding category"
                className="inline-flex h-11 items-center justify-center rounded-lg border border-white/10 px-3 text-muted hover:bg-white/[0.05] hover:text-foreground"
                disabled={busy}
                onClick={() => setAdding(false)}
                type="button"
              >
                <X aria-hidden="true" size={17} />
              </button>
              <button
                aria-label="Save category"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-emerald px-3 text-[#04120c] hover:bg-emerald/90 disabled:opacity-50"
                disabled={busy}
                type="submit"
              >
                {busy ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" size={17} />
                ) : (
                  <Check aria-hidden="true" size={17} />
                )}
              </button>
            </div>
          </form>
        )}

        {dataUnavailable ? (
          <div className="rounded-xl border border-dashed border-white/10 px-5 py-8 text-center">
            <Tag aria-hidden="true" className="mx-auto mb-3 text-muted" size={20} />
            <p className="text-sm font-medium text-foreground">
              Categories unavailable
            </p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Retry the request above to load your categories.
            </p>
          </div>
        ) : categories.length === 0 && !adding ? (
          <div className="rounded-xl border border-dashed border-white/10 px-5 py-8 text-center">
            <Tag aria-hidden="true" className="mx-auto mb-3 text-muted" size={20} />
            <p className="text-sm font-medium text-foreground">Start with a category</p>
            <p className="mt-1 text-xs leading-5 text-muted">
              Create categories that match the way you spend.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-white/[0.06]">
            {categories.map((category) => (
              <li className="py-2 first:pt-0 last:pb-0" key={category.id}>
                {editingId === category.id ? (
                  <form
                    className="flex items-center gap-2"
                    onSubmit={handleRename}
                  >
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <input
                      aria-label={`Rename ${category.name}`}
                      autoFocus
                      className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-background px-3 text-sm text-foreground outline-none focus:border-emerald/60"
                      maxLength={60}
                      onChange={(event) => setEditingName(event.target.value)}
                      required
                      value={editingName}
                    />
                    <button
                      aria-label="Save category name"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-2 text-emerald hover:bg-emerald/10"
                      disabled={busy}
                      type="submit"
                    >
                      {busy ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="animate-spin"
                          size={16}
                        />
                      ) : (
                        <Check aria-hidden="true" size={16} />
                      )}
                    </button>
                    <button
                      aria-label="Cancel renaming category"
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-2 text-muted hover:bg-white/[0.06] hover:text-foreground"
                      disabled={busy}
                      onClick={() => setEditingId(null)}
                      type="button"
                    >
                      <X aria-hidden="true" size={16} />
                    </button>
                  </form>
                ) : (
                  <div className="flex min-h-11 items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                      {category.name}
                    </span>
                    <button
                      aria-label={`Rename ${category.name}`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-2 text-muted transition-colors hover:bg-white/[0.06] hover:text-foreground"
                      onClick={() => startEditing(category)}
                      type="button"
                    >
                      <Pencil aria-hidden="true" size={15} />
                    </button>
                    <button
                      aria-label={`Delete ${category.name}`}
                      className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg p-2 text-muted transition-colors hover:bg-rose-400/10 hover:text-rose-300"
                      onClick={() => {
                        setDeleteError('')
                        setDeleteTarget(category)
                      }}
                      type="button"
                    >
                      <Trash2 aria-hidden="true" size={15} />
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {deleteTarget && (
        <ConfirmDialog
          busy={busy}
          confirmLabel="Delete category"
          description={`Delete “${deleteTarget.name}”? Categories linked to existing expenses cannot be removed.`}
          error={deleteError}
          onCancel={() => {
            if (!busy) {
              setDeleteTarget(null)
              setDeleteError('')
            }
          }}
          onConfirm={() => void handleDelete()}
          title="Delete category?"
        />
      )}
    </section>
  )
}
