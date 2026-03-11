<script lang="ts">

  export let count = 6
</script>

<div class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading notes">
  {#each Array(count) as _, i}
    <div
      class="flex flex-col gap-3 rounded-2xl border p-5
             border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800"
    >
      <div
        class="h-5 w-3/4 animate-pulse rounded-md
               bg-slate-200 dark:bg-slate-700"
        style="animation-delay: {i * 0.05}s"
      ></div>

      <div class="flex flex-col gap-2">
        <div class="h-3.5 w-full animate-pulse rounded-md bg-slate-100 dark:bg-slate-700/70"
             style="animation-delay: {i * 0.05 + 0.1}s"></div>
        <div class="h-3.5 w-5/6 animate-pulse rounded-md bg-slate-100 dark:bg-slate-700/70"
             style="animation-delay: {i * 0.05 + 0.15}s"></div>
        <div class="h-3.5 w-4/6 animate-pulse rounded-md bg-slate-100 dark:bg-slate-700/70"
             style="animation-delay: {i * 0.05 + 0.2}s"></div>
      </div>

      <div class="h-3.5 w-24 animate-pulse rounded-md bg-slate-100 dark:bg-slate-700/70 mt-auto"
           style="animation-delay: {i * 0.05 + 0.25}s"></div>
    </div>
  {/each}
</div>

<span class="sr-only">Loading notes, please wait…</span>
