<script lang="ts">

  import type { Note, NoteInput } from '../api/notesApi'
  import { createEventDispatcher, onMount } from 'svelte'

  export let note: Note | null = null
  export let loading = false

  const dispatch = createEventDispatcher<{
    submit: NoteInput
    cancel: void
  }>()

  let title   = note?.title   ?? ''
  let content = note?.content ?? ''
  let pinned  = note?.pinned  ?? false
  let titleEl: HTMLInputElement

  $: titleError   = title.trim().length   === 0
  $: contentError = content.trim().length === 0
  $: dirty = title !== (note?.title ?? '') || content !== (note?.content ?? '')

  onMount(() => {
    titleEl?.focus()
  })

  function handleSubmit(e: SubmitEvent): void {
    e.preventDefault()
    if (titleError || contentError) return
    dispatch('submit', { title: title.trim(), content: content.trim(), pinned })
  }

  function handleKeydown(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault()
      if (!titleError && !contentError) {
        dispatch('submit', { title: title.trim(), content: content.trim(), pinned })
      }
    }
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<form
  on:submit={handleSubmit}
  on:keydown={handleKeydown}
  class="flex flex-col gap-5"
  aria-label="{note ? 'Edit note' : 'Create note'} form"
  novalidate
>
  <div class="flex flex-col gap-1.5">
    <label for="note-title" class="text-sm font-medium text-slate-700 dark:text-slate-300">
      Title <span class="text-red-500" aria-hidden="true">*</span>
    </label>
    <input
      bind:this={titleEl}
      bind:value={title}
      id="note-title"
      type="text"
      placeholder="Give your note a title…"
      maxlength="200"
      autocomplete="off"
      class="w-full rounded-xl border px-4 py-2.5 text-sm transition-colors
             bg-white text-slate-900 placeholder-slate-400
             border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
             dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500
             dark:border-slate-600 dark:focus:border-indigo-400
             {titleError && title !== '' ? 'border-red-400 dark:border-red-500' : ''}"
      aria-invalid={titleError && title !== ''}
      aria-describedby={titleError && title !== '' ? 'title-error' : undefined}
    />
    {#if titleError && title !== ''}
      <p id="title-error" class="text-xs text-red-500" role="alert">Title is required</p>
    {/if}
  </div>

  <div class="flex flex-col gap-1.5">
    <label for="note-content" class="text-sm font-medium text-slate-700 dark:text-slate-300">
      Content <span class="text-red-500" aria-hidden="true">*</span>
    </label>
    <textarea
      bind:value={content}
      id="note-content"
      placeholder="Start writing…"
      rows="8"
      class="w-full resize-y rounded-xl border px-4 py-2.5 text-sm leading-relaxed
             transition-colors
             bg-white text-slate-900 placeholder-slate-400
             border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
             dark:bg-slate-900 dark:text-slate-100 dark:placeholder-slate-500
             dark:border-slate-600 dark:focus:border-indigo-400
             {contentError && content !== '' ? 'border-red-400 dark:border-red-500' : ''}"
      aria-invalid={contentError && content !== ''}
      aria-describedby={contentError && content !== '' ? 'content-error' : undefined}
    ></textarea>
    {#if contentError && content !== ''}
      <p id="content-error" class="text-xs text-red-500" role="alert">Content is required</p>
    {:else}
      <p class="text-right text-xs text-slate-400 dark:text-slate-500">
        {content.length} chars
      </p>
    {/if}
  </div>

  <label class="flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3
                border-slate-200 bg-slate-50 transition-colors
                hover:border-indigo-300 hover:bg-indigo-50
                dark:border-slate-700 dark:bg-slate-800
                dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30">
    <input
      bind:checked={pinned}
      type="checkbox"
      class="h-4 w-4 rounded border-slate-300 text-indigo-600
             focus:ring-indigo-500 dark:border-slate-600 dark:bg-slate-700"
    />
    <span class="text-sm text-slate-700 dark:text-slate-300">Pin this note to the top</span>
    <span class="ml-auto text-base" aria-hidden="true">📌</span>
  </label>

  <div class="flex items-center justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
    <p class="mr-auto text-xs text-slate-400 dark:text-slate-500 hidden sm:block">
      ⌘ Enter to save
    </p>
    <button
      type="button"
      on:click={() => dispatch('cancel')}
      class="rounded-xl px-4 py-2 text-sm font-medium transition-colors
             text-slate-600 hover:bg-slate-100
             dark:text-slate-400 dark:hover:bg-slate-700"
    >
      Cancel
    </button>
    <button
      type="submit"
      disabled={loading || titleError || contentError}
      class="flex items-center gap-2 rounded-xl px-5 py-2 text-sm font-medium
             transition-all duration-150
             bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95
             disabled:opacity-50 disabled:cursor-not-allowed
             focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
             dark:focus:ring-offset-slate-900"
    >
      {#if loading}
        <svg class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
        </svg>
      {/if}
      {note ? 'Save changes' : 'Create note'}
    </button>
  </div>
</form>
