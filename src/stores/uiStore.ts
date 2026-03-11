import { writable, derived } from 'svelte/store'

const DARK_KEY = 'notes-dark-mode'

function createDarkModeStore() {
  const stored = localStorage.getItem(DARK_KEY)
  const initial = stored !== null
    ? stored === 'true'
    : window.matchMedia('(prefers-color-scheme: dark)').matches

  const { subscribe, update, set } = writable<boolean>(initial)

  function apply(dark: boolean): void {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem(DARK_KEY, String(dark))
  }

  apply(initial)

  return {
    subscribe,
    toggle() {
      update(v => {
        apply(!v)
        return !v
      })
    },
    set(v: boolean) {
      apply(v)
      set(v)
    },
  }
}

export const darkMode = createDarkModeStore()

type ModalType = 'create' | 'edit' | 'delete' | null

interface ModalState {
  type: ModalType
  noteId: string | null
}

const _modal = writable<ModalState>({ type: null, noteId: null })

export const modal = derived(_modal, m => m)

export const modalStore = {
  open(type: Exclude<ModalType, null>, noteId?: string): void {
    _modal.set({ type, noteId: noteId ?? null })
  },
  close(): void {
    _modal.set({ type: null, noteId: null })
  },
}

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastAction {
  label: string
  action: () => void
}

export interface Toast {
  id:      string
  message: string
  variant: ToastVariant
  action?: ToastAction
}

const _toasts = writable<Toast[]>([])

export const toasts = derived(_toasts, t => t)

export const toastStore = {
  show(
    message: string,
    variant: ToastVariant = 'info',
    action?: ToastAction,
    duration = 4000,
  ): void {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const toast: Toast = { id, message, variant, action }
    _toasts.update(list => [...list, toast])

    setTimeout(() => {
      _toasts.update(list => list.filter(t => t.id !== id))
    }, duration)
  },

  dismiss(id: string): void {
    _toasts.update(list => list.filter(t => t.id !== id))
  },
}

type SyncStatus = 'idle' | 'syncing' | 'error' | 'offline'

export const syncStatus = writable<SyncStatus>('idle')