<script lang="ts">

  import type { Note } from '../api/notesApi'
  import { createEventDispatcher } from 'svelte'
  import { fly, fade } from 'svelte/transition'

  export let note: Note
  export let loading = false

  const dispatch = createEventDispatcher<{
    confirm: void
    cancel:  void
  }>()
</script>

<div
  class="fixed inset-0 z-50 flex items-center justify-center p-4"
  role="dialog"
  aria-modal="true"
  aria-labelledby="delete-title"
>
  <div
    class="absolute inset-0 bg-black/50 backdrop-blur-sm"
    transition:fade={{ duration: 150 }}
    on:click={() => dispatch('cancel')}
    aria-hidden="true"
  ></div>

  <div
    class="relative z-10 w-full max-w-sm rounded-2xl p-6 shadow-xl
           bg-white dark:bg-slate-800
           border border-slate-200 dark:border-slate-700"
    transition:fly={{ y: 16, duration: 200 }}
  >
    <div class="mb-4 flex h-12 w-12 items-center justify-center rounded-full
                bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
      <svg class="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
      </svg>
    </div>

    <h2 id="delete-title" class="text-lg font-semibold text-slate-900 dark:text-slate-50">
      Delete note?
    </h2>
    <p class="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
      "<span class="font-medium">{note.title}</span>" will be removed.
      You can undo this within 10 seconds.
    </p>

    <div class="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <button
        on:click={() => dispatch('cancel')}
        disabled={loading}
        class="rounded-xl px-4 py-2 text-sm font-medium transition-colors
               text-slate-700 hover:bg-slate-100
               dark:text-slate-300 dark:hover:bg-slate-700
               disabled:opacity-50"
      >
        Cancel
      </button>
      <button
        on:click={() => dispatch('confirm')}
        disabled={loading}
        class="flex items-center justify-center gap-2 rounded-xl px-4 py-2
               text-sm font-medium transition-all active:scale-95
               bg-red-500 text-white hover:bg-red-600
               disabled:opacity-50 disabled:cursor-not-allowed
               focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2
               dark:focus:ring-offset-slate-800"
      >
        {#if loading}
          <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
          </svg>
        {/if}
        Delete
      </button>
    </div>
  </div>
</div>
