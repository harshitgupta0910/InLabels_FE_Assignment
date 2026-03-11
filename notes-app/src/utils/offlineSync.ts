import { syncStatus } from '../stores/uiStore'
import * as api from '../api/notesApi'
import type { NoteInput } from '../api/notesApi'

const QUEUE_KEY = 'notes-offline-queue'

interface CreateOp {
  type: 'create'
  payload: NoteInput
}

interface UpdateOp {
  type: 'update'
  payload: { id: string; data: Partial<NoteInput> }
}

interface DeleteOp {
  type: 'delete'
  payload: { id: string }
}

export type QueuedOperation = CreateOp | UpdateOp | DeleteOp

function readQueue(): QueuedOperation[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY)
    return raw ? (JSON.parse(raw) as QueuedOperation[]) : []
  } catch {
    return []
  }
}

function writeQueue(ops: QueuedOperation[]): void {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(ops))
}

export const offlineQueue = {
  enqueue(op: QueuedOperation): void {
    const queue = readQueue()
    writeQueue([...queue, op])
    syncStatus.set('offline')
  },

  length(): number {
    return readQueue().length
  },

  clear(): void {
    localStorage.removeItem(QUEUE_KEY)
  },
}

async function processOperation(op: QueuedOperation): Promise<void> {
  switch (op.type) {
    case 'create':
      await api.createNote(op.payload)
      break
    case 'update':
      await api.updateNote(op.payload.id, op.payload.data)
      break
    case 'delete':
      await api.deleteNote(op.payload.id)
      break
  }
}

export async function syncPendingOperations(): Promise<void> {
  const queue = readQueue()
  if (queue.length === 0) {
    syncStatus.set('idle')
    return
  }

  syncStatus.set('syncing')

  const remaining: QueuedOperation[] = []

  for (const op of queue) {
    try {
      await processOperation(op)
    } catch {
      remaining.push(op)
    }
  }

  writeQueue(remaining)
  syncStatus.set(remaining.length > 0 ? 'error' : 'idle')
}

export function initOfflineSync(): () => void {
  const handleOnline = () => void syncPendingOperations()
  const handleOffline = () => syncStatus.set('offline')

  window.addEventListener('online',  handleOnline)
  window.addEventListener('offline', handleOffline)

  if (!navigator.onLine) syncStatus.set('offline')

  return () => {
    window.removeEventListener('online',  handleOnline)
    window.removeEventListener('offline', handleOffline)
  }
}
