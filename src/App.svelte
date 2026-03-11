<script lang="ts">

  import { onMount, onDestroy } from 'svelte'
  import Toast         from './components/Toast.svelte'
  import SyncIndicator from './components/SyncIndicator.svelte'
  import Home          from './routes/Home.svelte'
  import NotFound      from './routes/NotFound.svelte'
  import { darkMode }  from './stores/uiStore'
  import { initOfflineSync } from './utils/offlineSync'

  let route = window.location.hash || '#/'

  function onHashChange(): void {
    route = window.location.hash || '#/'
  }

  let cleanupOfflineSync: (() => void) | null = null

  onMount(() => {
    cleanupOfflineSync = initOfflineSync()
    window.addEventListener('hashchange', onHashChange)
  })

  onDestroy(() => {
    cleanupOfflineSync?.()
    window.removeEventListener('hashchange', onHashChange)
  })
</script>

<div class="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-100 transition-colors duration-200">

  <header class="sticky top-0 z-40 border-b border-slate-200 bg-white/80
                 backdrop-blur-md dark:border-slate-700 dark:bg-slate-900/80">
    <div class="mx-auto flex max-w-7xl items-center justify-between
                gap-4 px-4 py-3 sm:px-6 lg:px-8">

      <a href="#/" class="flex items-center gap-2.5 group" aria-label="Notes home">
        <span class="flex h-9 w-9 items-center justify-center rounded-xl
                     bg-indigo-600 text-white shadow-sm
                     group-hover:bg-indigo-700 transition-colors">
          <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
          </svg>
        </span>
        <span class="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50
                     group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
          Notes
        </span>
      </a>

      <div class="flex items-center gap-2">
        <SyncIndicator />

        <button
          on:click={() => darkMode.toggle()}
          class="flex h-9 w-9 items-center justify-center rounded-xl transition-colors
                 text-slate-500 hover:bg-slate-100 hover:text-slate-700
                 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200
                 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          aria-label={$darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={$darkMode ? 'Light mode' : 'Dark mode'}
        >
          {#if $darkMode}
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="5"/>
              <path stroke-linecap="round" stroke-linejoin="round"
                    d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42
                       M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>
            </svg>
          {:else}
            <svg class="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round"
                    d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>
            </svg>
          {/if}
        </button>
      </div>
    </div>
  </header>

  <main class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
    {#if route === '#/' || route === ''}
      <Home />
    {:else}
      <NotFound />
    {/if}
  </main>

 
</div>

<Toast />
