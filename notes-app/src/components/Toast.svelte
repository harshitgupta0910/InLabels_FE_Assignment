<script lang="ts">

  import { fly, fade } from 'svelte/transition'
  import { flip } from 'svelte/animate'
  import { toasts, toastStore } from '../stores/uiStore'

  const variantStyles: Record<string, string> = {
    success: 'bg-emerald-600 text-white',
    error:   'bg-red-600 text-white',
    info:    'bg-slate-800 text-white dark:bg-slate-700',
    warning: 'bg-amber-500 text-white',
  }

  const icons: Record<string, string> = {
    success: '✓',
    error:   '✕',
    info:    'ℹ',
    warning: '⚠',
  }
</script>

<div
  class="fixed bottom-4 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2
         flex-col gap-2 px-4 sm:left-auto sm:right-4 sm:translate-x-0 sm:px-0"
  aria-live="polite"
  aria-atomic="false"
  aria-label="Notifications"
>
  {#each $toasts as toast (toast.id)}
    <div
      animate:flip={{ duration: 200 }}
      in:fly={{ y: 12, duration: 200 }}
      out:fade={{ duration: 150 }}
      class="flex items-center gap-3 rounded-xl px-4 py-3 shadow-lg
             {variantStyles[toast.variant] ?? variantStyles['info']}"
      role="alert"
    >
      <span class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full
                   bg-white/20 text-xs font-bold" aria-hidden="true">
        {icons[toast.variant] ?? icons['info']}
      </span>

      <p class="flex-1 text-sm font-medium">{toast.message}</p>

      {#if toast.action}
        <button
          on:click={() => { toast.action?.action(); toastStore.dismiss(toast.id) }}
          class="shrink-0 rounded-lg border border-white/30 px-2.5 py-1 text-xs
                 font-semibold transition-colors hover:bg-white/20 focus:outline-none
                 focus:ring-2 focus:ring-white/50"
        >
          {toast.action.label}
        </button>
      {/if}

      <button
        on:click={() => toastStore.dismiss(toast.id)}
        class="shrink-0 rounded-lg p-0.5 transition-colors hover:bg-white/20
               focus:outline-none focus:ring-2 focus:ring-white/50"
        aria-label="Dismiss notification"
      >
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
        </svg>
      </button>
    </div>
  {/each}
</div>
