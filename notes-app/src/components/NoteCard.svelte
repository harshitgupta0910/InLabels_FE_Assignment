<script lang="ts">

  import type { Note } from '../api/notesApi'

  export let note: Note
  export let onEdit:   (n: Note) => void = () => undefined
  export let onDelete: (n: Note) => void = () => undefined
  export let onPin:    (n: Note) => void = () => undefined

  function formatDate(iso: string): string {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    }).format(new Date(iso))
  }

  function preview(text: string, max = 160): string {
    return text.length > max ? text.slice(0, max).trimEnd() + '…' : text
  }
</script>

<article
  class="group relative flex flex-col gap-3 rounded-2xl border p-5 shadow-sm
         transition-all duration-200
         bg-white border-slate-200 hover:shadow-md hover:border-slate-300
         dark:bg-slate-800 dark:border-slate-700 dark:hover:border-slate-600
         animate-slide-up
         {note.pinned ? 'ring-2 ring-indigo-400 dark:ring-indigo-500' : ''}"
  aria-label="Note: {note.title}"
>
  <button
    class="absolute inset-0 rounded-2xl cursor-pointer focus:outline-none
           focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-inset"
    aria-label="Open note: {note.title}"
    on:click={() => onEdit(note)}
  ></button>
  {#if note.pinned}
    <span
      class="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center
             rounded-full bg-indigo-500 text-white shadow-sm text-xs"
      aria-label="Pinned"
    >
      📌
    </span>
  {/if}

  <div class="flex items-start justify-between gap-2">
    <h2 class="flex-1 text-base font-semibold leading-snug text-slate-900 dark:text-slate-50 line-clamp-2">
      {note.title}
    </h2>

    <div
      class="relative z-10 flex shrink-0 gap-1 opacity-0 transition-opacity
             group-hover:opacity-100 group-focus-within:opacity-100"
      role="group"
      aria-label="Note actions"
    >
      <button
        class="rounded-lg p-1.5 text-slate-400 transition-colors
               hover:bg-slate-100 hover:text-indigo-600
               dark:hover:bg-slate-700 dark:hover:text-indigo-400"
        aria-label="{note.pinned ? 'Unpin note' : 'Pin note'}"
        title="{note.pinned ? 'Unpin' : 'Pin'}"
        on:click|stopPropagation={() => onPin(note)}
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill={note.pinned ? 'currentColor' : 'none'} stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/>
        </svg>
      </button>

      <button
        class="rounded-lg p-1.5 text-slate-400 transition-colors
               hover:bg-slate-100 hover:text-slate-700
               dark:hover:bg-slate-700 dark:hover:text-slate-200"
        aria-label="Edit note"
        title="Edit"
        on:click|stopPropagation={() => onEdit(note)}
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
        </svg>
      </button>

      <button
        class="rounded-lg p-1.5 text-slate-400 transition-colors
               hover:bg-red-50 hover:text-red-500
               dark:hover:bg-red-900/30 dark:hover:text-red-400"
        aria-label="Delete note"
        title="Delete"
        on:click|stopPropagation={() => onDelete(note)}
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
        </svg>
      </button>
    </div>
  </div>

  <p class="flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-4">
    {preview(note.content)}
  </p>

  <footer class="flex items-center justify-between text-xs text-slate-400 dark:text-slate-500">
    <time datetime={note.createdAt}>{formatDate(note.createdAt)}</time>
    {#if note.content.length > 160}
      <span>{note.content.split(/\s+/).length} words</span>
    {/if}
  </footer>
</article>
