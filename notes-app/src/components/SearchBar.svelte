<script lang="ts">

  import { createEventDispatcher, onDestroy } from 'svelte'
  import { debounce } from '../utils/debounce'

  export let value  = ''
  export let delay  = 350
  export let placeholder = 'Search notes…'

  const dispatch = createEventDispatcher<{ search: string }>()

  const debouncedDispatch = debounce((v: string) => dispatch('search', v), delay)

  function handleInput(e: Event): void {
    const input = e.target as HTMLInputElement
    value = input.value
    debouncedDispatch(value)
  }

  function clearSearch(): void {
    value = ''
    dispatch('search', '')
    debouncedDispatch.cancel()
  }

  onDestroy(() => debouncedDispatch.cancel())
</script>

<div class="relative flex-1">
  <span class="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400 dark:text-slate-500">
    <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="11" cy="11" r="8"/>
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35"/>
    </svg>
  </span>

  <input
    type="search"
    bind:value
    on:input={handleInput}
    {placeholder}
    autocomplete="off"
    class="w-full rounded-xl border bg-white py-2.5 pl-10 pr-10 text-sm
           text-slate-900 placeholder-slate-400 transition-colors
           border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20
           dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500
           dark:border-slate-600 dark:focus:border-indigo-400"
    aria-label="Search notes"
  />

  {#if value}
    <button
      on:click={clearSearch}
      class="absolute inset-y-0 right-3 flex items-center text-slate-400
             transition-colors hover:text-slate-600 dark:hover:text-slate-300"
      aria-label="Clear search"
    >
      <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
      </svg>
    </button>
  {/if}
</div>
