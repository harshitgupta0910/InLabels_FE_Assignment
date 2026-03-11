<script lang="ts">

  import { createEventDispatcher, onMount, onDestroy } from 'svelte'
  import { fly, fade } from 'svelte/transition'

  export let title: string
  export let size: 'sm' | 'md' | 'lg' = 'md'

  const dispatch = createEventDispatcher<{ close: void }>()

  const sizeClass: Record<string, string> = {
    sm: 'max-w-sm',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
  }

  function handleKeydown(e: KeyboardEvent): void {
    if (e.key === 'Escape') dispatch('close')
  }

  onMount(() => {
    document.addEventListener('keydown', handleKeydown)
    document.body.style.overflow = 'hidden'
  })

  onDestroy(() => {
    document.removeEventListener('keydown', handleKeydown)
    document.body.style.overflow = ''
  })
</script>

<div
  class="fixed inset-0 z-50 flex items-center justify-center p-4"
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
>
  <div
    class="absolute inset-0 bg-black/50 backdrop-blur-sm"
    transition:fade={{ duration: 150 }}
    on:click={() => dispatch('close')}
    aria-hidden="true"
  ></div>

  <div
    class="relative z-10 flex w-full flex-col max-h-[90vh] rounded-2xl shadow-2xl
           bg-white dark:bg-slate-800
           border border-slate-200 dark:border-slate-700
           {sizeClass[size]}"
    transition:fly={{ y: 20, duration: 220 }}
  >
    <div class="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 px-6 py-4">
      <h2 id="modal-title" class="text-lg font-semibold text-slate-900 dark:text-slate-50">
        {title}
      </h2>
      <button
        on:click={() => dispatch('close')}
        class="flex h-8 w-8 items-center justify-center rounded-lg transition-colors
               text-slate-500 hover:bg-slate-100 hover:text-slate-700
               dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200
               focus:outline-none focus:ring-2 focus:ring-indigo-500"
        aria-label="Close modal"
      >
        <svg class="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>

    <div class="overflow-y-auto px-6 py-5">
      <slot />
    </div>
  </div>
</div>
