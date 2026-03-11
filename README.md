# SHA-256 of GitHub username

```
# Replace the placeholder below with the SHA-256 hash of your GitHub username.
# Example (Node.js): require('crypto').createHash('sha256').update('your-username').digest('hex')
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
```

---

# Notes App

A production-quality, responsive Notes application built as a frontend internship take-home assignment.

**Live demo:** _deploy to Vercel / Netlify and add link here_

---

## Quick start

```bash
# 1. Install dependencies
npm install

# 2. Set the MockAPI URL in .env
#    VITE_API_URL=https://<your-mockapi-id>.mockapi.io/api/v1

# 3. Start the dev server
npm run dev
```

Other scripts:

| Command | Purpose |
|---|---|
| `npm run build` | Production build |
| `npm run preview` | Preview the production build locally |
| `npm run check` | Svelte + TypeScript type checking |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript strict check |

---

## Technology choices

| Layer | Choice | Reason |
|---|---|---|
| Framework | **Svelte 5** | Fine-grained reactivity, zero-overhead stores, tiny bundle |
| Language | **TypeScript strict** | Catches errors at compile time, no implicit `any` |
| Styles | **TailwindCSS v4** | Utility-first, colocated, no naming overhead |
| Build | **Vite 7** | Instant HMR, native ESM, fast production builds |
| HTTP | **Fetch API** | Native browser API, no additional dependency |

---

## Architecture decisions

### Store-centric data flow

All async side effects (API calls, optimistic updates, rollbacks) live in `notesStore.ts`. Components dispatch actions and subscribe to derived state — they never call `fetch` directly. This makes components small, testable, and easy to reason about.

### Optimistic UI

Create / edit / delete operations update the UI immediately before the API call resolves. On failure the store rolls back to the previous state and shows a toast. This makes interactions feel instant on good connections and gracefully recovers on bad ones.

### Soft delete with undo

When a user deletes a note, it is removed from the UI immediately but the actual `DELETE /notes/:id` call is deferred by 10 seconds. During that window a toast with an **Undo** button is shown. If the user clicks Undo the note is restored without ever hitting the API. This eliminates accidental data loss without confirmation dialogs.

### Server-side search, sort, and pagination

Search, sorting, and pagination are all delegated to MockAPI via URL query parameters (`?search=`, `?sortBy=`, `?order=`, `?page=`, `?limit=`). The client never filters or sorts data locally, keeping the JS bundle lean and making future scaling straightforward.

### Offline sync queue

Create / edit / delete operations that fail because the user is offline are serialised into `localStorage`. On reconnect (`window.addEventListener('online')`) they are replayed in order. This gives basic offline-first behaviour without a service worker.

---

## Project structure

```
src/
  api/
    notesApi.ts        # Typed Fetch wrapper for all MockAPI endpoints

  components/
    NoteCard.svelte    # Single note card (pure, event-driven)
    NoteForm.svelte    # Create / Edit form with real-time validation
    DeleteModal.svelte # Confirmation modal for destructive action
    Modal.svelte       # Generic modal shell (header, scroll, Esc-close)
    Pagination.svelte  # Accessible page controls with ellipsis range
    SearchBar.svelte   # Debounced search input (350 ms)
    Toast.svelte       # Global notification queue with undo support
    LoadingSkeleton.svelte  # Animated skeleton card grid
    SyncIndicator.svelte    # Offline / syncing / error chip

  stores/
    notesStore.ts      # Notes state, CRUD actions, soft-delete queue
    uiStore.ts         # Dark mode, modal state, toast queue, sync status

  utils/
    debounce.ts        # Generic typed debounce with .cancel()
    offlineSync.ts     # localStorage queue + network listener

  routes/
    Home.svelte        # Main view: toolbar, note grid, pagination, modals
    NotFound.svelte    # 404 fallback

  App.svelte           # Root shell: header, hash router, footer
  main.ts              # Svelte mount point
```

---

## Additional feature: Pinned notes

Notes can be **pinned** by clicking the bookmark icon on a card or checking the "Pin" checkbox in the create/edit form. Pinned notes:

- Always appear at the top of the grid, before unpinned notes
- Are visually distinguished with a ring border and a `📌` badge
- Persist their pinned state via the `PUT /notes/:id` API endpoint

This feature was chosen because it solves a real user need (keeping important notes accessible) and requires changes across the API layer, store, form, and card without being excessive for the scope of the assignment.

---

## Keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + N` / `Cmd + N` | Open "New note" modal |
| `Esc` | Close any open modal |
| `Ctrl + Enter` / `Cmd + Enter` | Submit note form |

---

## Trade-offs

| Decision | Trade-off |
|---|---|
| Hash-based routing (no router library) | Simpler setup; doesn't support deep-linking or browser history well at scale |
| `localStorage` for offline queue | Simple and synchronous; not suitable for large payloads or binary data |
| Optimistic UI without server confirmation | Slightly stale UI on rollback; acceptable given the low contention of a personal notes app |
| Server-side pagination with MockAPI | Depends on MockAPI's `X-Total-Count` header; a real backend would need explicit pagination metadata |
| No service worker | Offline support only queues mutations, doesn't serve cached pages; a production app would add a SW |

---

## What I'd improve with more time

- **E2E tests** (Playwright) covering the full CRUD flow
- **Rich text editor** (e.g. Tiptap) instead of a plain `<textarea>`
- **Tags / labels** with server-side filtering
- **Service worker** for true offline read access
- **Optimistic pagination** so the total count is always accurate immediately after a create/delete
- **Drag-and-drop** reordering for pinned notes
- **Virtual scrolling** for very large note lists


[VS Code](https://code.visualstudio.com/) + [Svelte](https://marketplace.visualstudio.com/items?itemName=svelte.svelte-vscode).

## Need an official Svelte framework?

Check out [SvelteKit](https://github.com/sveltejs/kit#readme), which is also powered by Vite. Deploy anywhere with its serverless-first approach and adapt to various platforms, with out of the box support for TypeScript, SCSS, and Less, and easily-added support for mdsvex, GraphQL, PostCSS, Tailwind CSS, and more.

## Technical considerations

**Why use this over SvelteKit?**

- It brings its own routing solution which might not be preferable for some users.
- It is first and foremost a framework that just happens to use Vite under the hood, not a Vite app.

This template contains as little as possible to get started with Vite + TypeScript + Svelte, while taking into account the developer experience with regards to HMR and intellisense. It demonstrates capabilities on par with the other `create-vite` templates and is a good starting point for beginners dipping their toes into a Vite + Svelte project.

Should you later need the extended capabilities and extensibility provided by SvelteKit, the template has been structured similarly to SvelteKit so that it is easy to migrate.

**Why `global.d.ts` instead of `compilerOptions.types` inside `jsconfig.json` or `tsconfig.json`?**

Setting `compilerOptions.types` shuts out all other types not explicitly listed in the configuration. Using triple-slash references keeps the default TypeScript setting of accepting type information from the entire workspace, while also adding `svelte` and `vite/client` type information.

**Why include `.vscode/extensions.json`?**

Other templates indirectly recommend extensions via the README, but this file allows VS Code to prompt the user to install the recommended extension upon opening the project.

**Why enable `allowJs` in the TS template?**

While `allowJs: false` would indeed prevent the use of `.js` files in the project, it does not prevent the use of JavaScript syntax in `.svelte` files. In addition, it would force `checkJs: false`, bringing the worst of both worlds: not being able to guarantee the entire codebase is TypeScript, and also having worse typechecking for the existing JavaScript. In addition, there are valid use cases in which a mixed codebase may be relevant.

**Why is HMR not preserving my local component state?**

HMR state preservation comes with a number of gotchas! It has been disabled by default in both `svelte-hmr` and `@sveltejs/vite-plugin-svelte` due to its often surprising behavior. You can read the details [here](https://github.com/rixo/svelte-hmr#svelte-hmr).

If you have state that's important to retain within a component, consider creating an external store which would not be replaced by HMR.

```ts
// store.ts
// An extremely simple external store
import { writable } from 'svelte/store'
export default writable(0)
```
