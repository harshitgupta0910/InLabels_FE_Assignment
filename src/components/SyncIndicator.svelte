<script lang="ts">

  import { syncStatus } from '../stores/uiStore'
  import { fade } from 'svelte/transition'
</script>

{#if $syncStatus !== 'idle'}
  <div
    transition:fade={{ duration: 200 }}
    class="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium
           {$syncStatus === 'offline'  ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400' : ''}
           {$syncStatus === 'syncing'  ? 'bg-blue-100  text-blue-700  dark:bg-blue-900/40  dark:text-blue-400'  : ''}
           {$syncStatus === 'error'    ? 'bg-red-100   text-red-700   dark:bg-red-900/40   dark:text-red-400'   : ''}"
    role="status"
    aria-live="polite"
  >
    {#if $syncStatus === 'offline'}
      <span class="relative flex h-2 w-2">
        <span class="h-2 w-2 rounded-full bg-amber-500"></span>
      </span>
      Offline
    {:else if $syncStatus === 'syncing'}
      <svg class="h-3 w-3 animate-spin" viewBox="0 0 24 24" fill="none">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
      </svg>
      Syncing…
    {:else if $syncStatus === 'error'}
      <svg class="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2a10 10 0 100 20A10 10 0 0012 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
      </svg>
      Sync failed
    {/if}
  </div>
{/if}
