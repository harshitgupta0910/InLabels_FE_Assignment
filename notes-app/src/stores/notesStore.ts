import { writable, derived, get } from 'svelte/store'
import type { Note, NoteInput, FetchNotesParams } from '../api/notesApi'
import * as api from '../api/notesApi'
import { toastStore } from './uiStore'
import { offlineQueue } from '../utils/offlineSync'

export type SortField = 'title' | 'createdAt' | 'id'
export type SortOrder = 'asc' | 'desc'

interface NotesState {
  items: Note[]
  total: number
  page: number
  limit: number
  loading: boolean
  error: string | null
}

interface FilterState {
  search: string
  sortBy: SortField
  order: SortOrder
}

interface PendingDelete {
  note: Note
  timerId: ReturnType<typeof setTimeout>
}

const pendingDeletes = new Map<string, PendingDelete>()

const _state = writable<NotesState>({
  items:   [],
  total:   0,
  page:    1,
  limit:   20,
  loading: false,
  error:   null,
})

const _filters = writable<FilterState>({
  search: '',
  sortBy: 'createdAt',
  order:  'desc',
})

export const notes        = derived(_state,   s => s.items)
export const totalNotes   = derived(_state,   s => s.total)
export const currentPage  = derived(_state,   s => s.page)
export const pageLimit    = derived(_state,   s => s.limit)
export const isLoading    = derived(_state,   s => s.loading)
export const notesError   = derived(_state,   s => s.error)
export const filters      = derived(_filters, f => f)
export const totalPages   = derived([_state, _filters], ([s]) =>
  Math.max(1, Math.ceil(s.total / s.limit)),
)

function setLoading(v: boolean): void {
  _state.update(s => ({ ...s, loading: v, error: null }))
}

function setError(msg: string): void {
  _state.update(s => ({ ...s, loading: false, error: msg }))
}

export async function loadNotes(overrides: Partial<FetchNotesParams> = {}): Promise<void> {
  setLoading(true)
  const { search, sortBy, order } = get(_filters)
  const { page, limit } = get(_state)

  try {
    const result = await api.fetchNotes({
      page, limit, search, sortBy, order, ...overrides,
    })
    _state.update(s => ({
      ...s,
      items:   result.data,
      total:   result.total,
      page:    result.page,
      loading: false,
    }))
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load notes'
    setError(msg)
    toastStore.show(msg, 'error')
  }
}

export function setSearch(search: string): void {
  _filters.update(f => ({ ...f, search }))
  _state.update(s => ({ ...s, page: 1 }))
  void loadNotes({ page: 1, search })
}

export function setSort(sortBy: SortField, order: SortOrder): void {
  _filters.update(f => ({ ...f, sortBy, order }))
  void loadNotes({ sortBy, order })
}

export function goToPage(page: number): void {
  _state.update(s => ({ ...s, page }))
  void loadNotes({ page })
}

export async function addNote(input: NoteInput): Promise<void> {
  const optimisticId = `temp_${Date.now()}`
  const optimistic: Note = {
    id:        optimisticId,
    title:     input.title,
    content:   input.content,
    pinned:    input.pinned ?? false,
    createdAt: new Date().toISOString(),
  }

  _state.update(s => ({ ...s, items: [optimistic, ...s.items], total: s.total + 1 }))

  try {
    const created = await api.createNote(input)
    _state.update(s => ({
      ...s,
      items: s.items.map(n => n.id === optimisticId ? created : n),
    }))
    toastStore.show('Note created', 'success')
  } catch (err) {
    _state.update(s => ({
      ...s,
      items: s.items.filter(n => n.id !== optimisticId),
      total: s.total - 1,
    }))
    const msg = err instanceof Error ? err.message : 'Failed to create note'

    if (!navigator.onLine) {
      offlineQueue.enqueue({ type: 'create', payload: input })
      toastStore.show('Offline â€“ note queued for sync', 'warning')
    } else {
      toastStore.show(msg, 'error')
    }
  }
}

export async function editNote(id: string, input: Partial<NoteInput>): Promise<void> {
  const previous = get(_state).items.find(n => n.id === id)
  _state.update(s => ({
    ...s,
    items: s.items.map(n => n.id === id ? { ...n, ...input } : n),
  }))

  try {
    const updated = await api.updateNote(id, input)
    _state.update(s => ({
      ...s,
      items: s.items.map(n => n.id === id ? updated : n),
    }))
    toastStore.show('Note updated', 'success')
  } catch (err) {
    if (previous) {
      _state.update(s => ({
        ...s,
        items: s.items.map(n => n.id === id ? previous : n),
      }))
    }
    const msg = err instanceof Error ? err.message : 'Failed to update note'

    if (!navigator.onLine) {
      offlineQueue.enqueue({ type: 'update', payload: { id, data: input } })
      toastStore.show('Offline â€“ edit queued for sync', 'warning')
    } else {
      toastStore.show(msg, 'error')
    }
  }
}

export function softDeleteNote(id: string): void {
  const note = get(_state).items.find(n => n.id === id)
  if (!note) return

  _state.update(s => ({ ...s, items: s.items.filter(n => n.id !== id), total: s.total - 1 }))

  const timerId = setTimeout(() => pendingDeletes.delete(id), 10_000)
  pendingDeletes.set(id, { note, timerId })

  void commitDelete(id, note)

  toastStore.show('Note deleted', 'info', {
    label: 'Undo',
    action: () => undoDelete(id),
  })
}

function undoDelete(id: string): void {
  const pending = pendingDeletes.get(id)
  if (!pending) return

  clearTimeout(pending.timerId)
  pendingDeletes.delete(id)

  void api.createNote({
    title:   pending.note.title,
    content: pending.note.content,
    pinned:  pending.note.pinned ?? false,
  }).then(created => {
    _state.update(s => ({
      ...s,
      items: [created, ...s.items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
      total: s.total + 1,
    }))
    toastStore.show('Note restored', 'success')
  }).catch(() => {
    toastStore.show('Failed to restore note', 'error')
  })
}

async function commitDelete(id: string, note: Note): Promise<void> {
  try {
    await api.deleteNote(id)
  } catch (err) {
    if (!navigator.onLine) {
      offlineQueue.enqueue({ type: 'delete', payload: { id } })
      return
    }
    const pending = pendingDeletes.get(id)
    if (pending) {
      clearTimeout(pending.timerId)
      pendingDeletes.delete(id)
    }
    _state.update(s => ({
      ...s,
      items: [note, ...s.items].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)),
      total: s.total + 1,
    }))
    const msg = err instanceof Error ? err.message : 'Failed to delete note'
    toastStore.show(msg, 'error')
  }
}

export function togglePin(id: string): void {
  const note = get(_state).items.find(n => n.id === id)
  if (!note) return
  void editNote(id, { pinned: !note.pinned })
}
