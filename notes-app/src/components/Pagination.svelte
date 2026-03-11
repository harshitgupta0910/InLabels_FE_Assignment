<script lang="ts">

  import { createEventDispatcher } from 'svelte'

  export let currentPage: number
  export let totalPages:  number
  export let loading = false

  const dispatch = createEventDispatcher<{ change: number }>()

  $: pages = buildPageRange(currentPage, totalPages)

  function buildPageRange(current: number, total: number): (number | '...')[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)

    const result: (number | '...')[] = [1]

    if (current > 3) result.push('...')

    const start = Math.max(2, current - 1)
    const end   = Math.min(total - 1, current + 1)

    for (let i = start; i <= end; i++) result.push(i)

    if (current < total - 2) result.push('...')
    result.push(total)

    return result
  }

  function go(page: number): void {
    if (page < 1 || page > totalPages || page === currentPage || loading) return
    dispatch('change', page)
  }
</script>

{#if totalPages > 1}
  <nav
    class="flex items-center justify-center gap-1.5"
    aria-label="Pagination"
  >
    <button
      on:click={() => go(currentPage - 1)}
      disabled={currentPage === 1 || loading}
      aria-label="Previous page"
      class="flex h-9 w-9 items-center justify-center rounded-xl transition-colors
             text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed
             dark:text-slate-400 dark:hover:bg-slate-700"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
      </svg>
    </button>

    {#each pages as page}
      {#if page === '...'}
        <span class="flex h-9 w-9 items-center justify-center text-sm text-slate-400 dark:text-slate-500">
          …
        </span>
      {:else}
        <button
          on:click={() => go(page)}
          disabled={loading}
          aria-label="Page {page}"
          aria-current={page === currentPage ? 'page' : undefined}
          class="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-medium
                 transition-colors disabled:cursor-not-allowed
                 {page === currentPage
                   ? 'bg-indigo-600 text-white shadow-sm'
                   : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'}"
        >
          {page}
        </button>
      {/if}
    {/each}

    <button
      on:click={() => go(currentPage + 1)}
      disabled={currentPage === totalPages || loading}
      aria-label="Next page"
      class="flex h-9 w-9 items-center justify-center rounded-xl transition-colors
             text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed
             dark:text-slate-400 dark:hover:bg-slate-700"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
      </svg>
    </button>
  </nav>
{/if}
