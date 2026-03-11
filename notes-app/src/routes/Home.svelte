<script lang="ts">

  import { onMount } from 'svelte'
  import { fly } from 'svelte/transition'

  import NoteCard       from '../components/NoteCard.svelte'
  import NoteForm       from '../components/NoteForm.svelte'
  import DeleteModal    from '../components/DeleteModal.svelte'
  import Modal          from '../components/Modal.svelte'
  import Pagination     from '../components/Pagination.svelte'
  import SearchBar      from '../components/SearchBar.svelte'
  import LoadingSkeleton from '../components/LoadingSkeleton.svelte'

  import {
    notes, isLoading, notesError, totalNotes,
    currentPage, totalPages, filters,
    loadNotes, addNote, editNote, softDeleteNote,
    setSearch, setSort, goToPage, togglePin,
  } from '../stores/notesStore'
  import { modalStore, modal } from '../stores/uiStore'
  import type { Note, NoteInput } from '../api/notesApi'
  import type { SortField, SortOrder } from '../stores/notesStore'

  let actionLoading = false
  let selectedNote: Note | null = null

  const SORT_OPTIONS: { label: string; value: `${SortField}:${SortOrder}` }[] = [
    { label: 'Newest first',   value: 'createdAt:desc' },
    { label: 'Oldest first',   value: 'createdAt:asc'  },
    { label: 'Title A–Z',      value: 'title:asc'      },
    { label: 'Title Z–A',      value: 'title:desc'     },
  ]

  $: currentSort = `${$filters.sortBy}:${$filters.order}` as `${SortField}:${SortOrder}`

  function handleSortChange(e: Event): void {
    const [by, order] = (e.target as HTMLSelectElement).value.split(':') as [SortField, SortOrder]
    setSort(by, order)
  }

  onMount(() => { void loadNotes() })

  function openCreate(): void {
    selectedNote = null
    modalStore.open('create')
  }

  function openEdit(note: Note): void {
    selectedNote = note
    modalStore.open('edit', note.id)
  }

  function openDelete(note: Note): void {
    selectedNote = note
    modalStore.open('delete', note.id)
  }

  async function handleCreate(e: CustomEvent<NoteInput>): Promise<void> {
    actionLoading = true
    await addNote(e.detail)
    actionLoading = false
    modalStore.close()
  }

  async function handleEdit(e: CustomEvent<NoteInput>): Promise<void> {
    if (!selectedNote) return
    actionLoading = true
    await editNote(selectedNote.id, e.detail)
    actionLoading = false
    modalStore.close()
  }

  function handleDelete(): void {
    if (!selectedNote) return
    softDeleteNote(selectedNote.id)
    modalStore.close()
  }

  function handleGlobalKey(e: KeyboardEvent): void {
    const target = e.target as HTMLElement
    const isTyping = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA'
    if ((e.ctrlKey || e.metaKey) && e.key === 'n' && !isTyping) {
      e.preventDefault()
      openCreate()
    }
  }

  $: pinnedNotes   = $notes.filter(n => n.pinned)
  $: unpinnedNotes = $notes.filter(n => !n.pinned)
  $: displayNotes  = [...pinnedNotes, ...unpinnedNotes]
</script>

<svelte:window on:keydown={handleGlobalKey} />

<div class="mb-6 flex flex-wrap items-center gap-3">
  <SearchBar
    value={$filters.search}
    on:search={(e) => setSearch(e.detail)}
  />

  <select
    value={currentSort}
    on:change={handleSortChange}
    class="rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors
           bg-white text-slate-700 border-slate-300
           hover:border-slate-400
           focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none
           dark:bg-slate-800 dark:text-slate-300 dark:border-slate-600
           dark:hover:border-slate-500 dark:focus:border-indigo-400"
    aria-label="Sort notes"
  >
    {#each SORT_OPTIONS as opt}
      <option value={opt.value}>{opt.label}</option>
    {/each}
  </select>

  <button
    on:click={openCreate}
    class="flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold
           bg-indigo-600 text-white shadow-sm transition-all
           hover:bg-indigo-700 active:scale-95
           focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
           dark:focus:ring-offset-slate-900"
    title="New note (Ctrl+N)"
  >
    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4"/>
    </svg>
    <span>New note</span>
  </button>
</div>

{#if !$isLoading && !$notesError}
  <p class="mb-4 text-xs text-slate-500 dark:text-slate-400" aria-live="polite">
    {#if $filters.search}
      {$totalNotes} result{$totalNotes !== 1 ? 's' : ''} for "<strong>{$filters.search}</strong>"
    {:else}
      {$totalNotes} note{$totalNotes !== 1 ? 's' : ''}
    {/if}
  </p>
{/if}

{#if $isLoading}
  <LoadingSkeleton count={6} />

{:else if $notesError}
  <div
    class="flex flex-col items-center justify-center gap-4 rounded-2xl border
           border-red-200 bg-red-50 px-6 py-16 text-center
           dark:border-red-900/50 dark:bg-red-950/20"
    role="alert"
  >
    <span class="text-4xl" aria-hidden="true">⚠️</span>
    <div>
      <p class="font-semibold text-red-700 dark:text-red-400">Failed to load notes</p>
      <p class="mt-1 text-sm text-red-600 dark:text-red-500">{$notesError}</p>
    </div>
    <button
      on:click={() => loadNotes()}
      class="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white
             hover:bg-red-700 transition-colors"
    >
      Try again
    </button>
  </div>

{:else if displayNotes.length === 0}
  <div
    class="flex flex-col items-center justify-center gap-4 rounded-2xl border
           border-slate-200 bg-slate-50 px-6 py-20 text-center
           dark:border-slate-700 dark:bg-slate-800/50"
  >
    {#if $filters.search}
      <span class="text-5xl" aria-hidden="true">🔍</span>
      <div>
        <p class="font-semibold text-slate-700 dark:text-slate-300">No notes found</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          No notes match "<strong>{$filters.search}</strong>".
          Try a different search term.
        </p>
      </div>
    {:else}
      <span class="text-5xl" aria-hidden="true">📝</span>
      <div>
        <p class="font-semibold text-slate-700 dark:text-slate-300">No notes yet</p>
        <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Create your first note to get started.
        </p>
      </div>
      <button
        on:click={openCreate}
        class="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white
               hover:bg-indigo-700 transition-colors"
      >
        Create a note
      </button>
    {/if}
  </div>

{:else}
  <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {#each displayNotes as note (note.id)}
      <div in:fly={{ y: 8, duration: 200 }}>
        <NoteCard
          {note}
          onEdit={openEdit}
          onDelete={openDelete}
          onPin={() => togglePin(note.id)}
        />
      </div>
    {/each}
  </div>

  {#if $totalPages > 1}
    <div class="mt-8 flex justify-center">
      <Pagination
        currentPage={$currentPage}
        totalPages={$totalPages}
        loading={$isLoading}
        on:change={(e) => goToPage(e.detail)}
      />
    </div>
  {/if}
{/if}

{#if $modal.type === 'create'}
  <Modal title="New note" size="lg" on:close={modalStore.close}>
    <NoteForm
      note={null}
      loading={actionLoading}
      on:submit={handleCreate}
      on:cancel={modalStore.close}
    />
  </Modal>
{/if}

{#if $modal.type === 'edit' && selectedNote}
  <Modal title="Edit note" size="lg" on:close={modalStore.close}>
    <NoteForm
      note={selectedNote}
      loading={actionLoading}
      on:submit={handleEdit}
      on:cancel={modalStore.close}
    />
  </Modal>
{/if}

{#if $modal.type === 'delete' && selectedNote}
  <DeleteModal
    note={selectedNote}
    loading={actionLoading}
    on:confirm={handleDelete}
    on:cancel={modalStore.close}
  />
{/if}
