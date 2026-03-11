import type { Note, NoteInput, FetchNotesParams, PaginatedNotes } from './notesApi'

const STORE_KEY = 'notes-mock-data'

function load(): Note[] {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return JSON.parse(raw) as Note[]
  } catch {
  }
  const seed: Note[] = [
    {
      id: '1',
      title: 'Welcome to Notes ÃƒÆ’Ã‚Â°Ãƒâ€¦Ã‚Â¸ÃƒÂ¢Ã¢â€šÂ¬Ã‹Å“ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¹',
      content: 'This is a demo note. You can create, edit, pin, and delete notes.\n\nTry the search bar, dark mode toggle, and the sort options above!',
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
      pinned: true,
    },
    {
      id: '2',
      title: 'Keyboard shortcuts',
      content: 'Ctrl + N  ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢  Create a new note\nEsc        ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢  Close a modal\nCtrl + Enter  ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢  Save a note',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
      pinned: false,
    },
    {
      id: '3',
      title: 'Offline support',
      content: 'This app queues create/edit/delete operations when offline and replays them when connectivity returns. Try turning off your network!',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      pinned: false,
    },
  ]
  save(seed)
  return seed
}

function save(notes: Note[]): void {
  localStorage.setItem(STORE_KEY, JSON.stringify(notes))
}

let _nextId = Date.now()
function nextId(): string {
  return String(++_nextId)
}

export const mockStore = {
  fetchNotes(params: FetchNotesParams): PaginatedNotes {
    let notes = load()

    if (params.search) {
      const q = params.search.toLowerCase()
      notes = notes.filter(n =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q),
      )
    }

    const field  = params.sortBy  ?? 'createdAt'
    const order  = params.order   ?? 'desc'
    notes = [...notes].sort((a, b) => {
      const av = a[field as keyof Note] as string
      const bv = b[field as keyof Note] as string
      return order === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av)
    })

    const total = notes.length
    const page  = params.page  ?? 1
    const limit = params.limit ?? 20
    const start = (page - 1) * limit
    return { data: notes.slice(start, start + limit), total, page, limit }
  },

  createNote(input: NoteInput): Note {
    const notes = load()
    const note: Note = {
      id:        nextId(),
      title:     input.title,
      content:   input.content,
      pinned:    input.pinned ?? false,
      createdAt: new Date().toISOString(),
    }
    save([note, ...notes])
    return note
  },

  updateNote(id: string, input: Partial<NoteInput>): Note {
    const notes = load()
    const idx = notes.findIndex(n => n.id === id)
    if (idx === -1) throw new Error(`Note ${id} not found`)
    const updated: Note = { ...notes[idx]!, ...input }
    const next = [...notes]
    next[idx] = updated
    save(next)
    return updated
  },
  deleteNote(id: string): void {
    save(load().filter(n => n.id !== id))
  },
}
