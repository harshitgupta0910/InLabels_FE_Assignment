import { mockStore } from './mockStore'

export interface Note {
  id: string
  title: string
  content: string
  createdAt: string
  pinned?: boolean
}

export interface NoteInput {
  title: string
  content: string
  pinned?: boolean
}

export interface FetchNotesParams {
  page?: number
  limit?: number
  search?: string
  sortBy?: 'title' | 'createdAt' | 'id'
  order?: 'asc' | 'desc'
}

export interface PaginatedNotes {
  data: Note[]
  total: number
  page: number
  limit: number
}

const BASE_URL: string = (import.meta.env.VITE_API_URL as string | undefined) ?? ''
const HAS_API = BASE_URL.length > 0

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${BASE_URL}${path}`
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  })

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText)
    throw new Error(`[${response.status}] ${text}`)
  }

  if (response.status === 204) return undefined as unknown as T
  return response.json() as Promise<T>
}

function buildQuery(params: FetchNotesParams): string {
  const q = new URLSearchParams()
  if (params.page  !== undefined) q.set('page',   String(params.page))
  if (params.limit !== undefined) q.set('limit',  String(params.limit))
  if (params.search)              q.set('search', params.search)
  if (params.sortBy)              q.set('sortBy', params.sortBy)
  if (params.order)               q.set('order',  params.order)
  const str = q.toString()
  return str ? `?${str}` : ''
}

export async function fetchNotes(params: FetchNotesParams = {}): Promise<PaginatedNotes> {
  const merged: FetchNotesParams = {
    page: 1, limit: 20, order: 'desc', sortBy: 'createdAt', ...params,
  }

  if (!HAS_API) return Promise.resolve(mockStore.fetchNotes(merged))

  const qs  = buildQuery(merged)
  const url = `${BASE_URL}/notes${qs}`
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
  })

  if (!response.ok) {
    const text = await response.text().catch(() => response.statusText)
    throw new Error(`[${response.status}] ${text}`)
  }

  const data  = (await response.json()) as Note[]
  const total = Number(response.headers.get('X-Total-Count') ?? data.length)

  return { data, total, page: merged.page ?? 1, limit: merged.limit ?? 20 }
}

export async function createNote(input: NoteInput): Promise<Note> {
  if (!HAS_API) return Promise.resolve(mockStore.createNote(input))
  return request<Note>('/notes', {
    method: 'POST',
    body: JSON.stringify({ ...input, createdAt: new Date().toISOString() }),
  })
}

export async function updateNote(id: string, input: Partial<NoteInput>): Promise<Note> {
  if (!HAS_API) return Promise.resolve(mockStore.updateNote(id, input))
  return request<Note>(`/notes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(input),
  })
}

export async function deleteNote(id: string): Promise<void> {
  if (!HAS_API) return Promise.resolve(mockStore.deleteNote(id))
  return request<void>(`/notes/${id}`, { method: 'DELETE' })
}
