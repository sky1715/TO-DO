# Kanban Task Board 

## What I changed / files
- `index.html` — UI + form + module imports
- `storage.js` — task data management (load, save, create, update, delete) and event emitter
- `render.js` — DOM rendering logic and minimal DOM reconciliation per column
- `dragdrop.js` — drag & drop wiring and draggable behavior
- `README.md` — this file

## Why split into `render`, `storage`, `dragdrop`
- **storage.js** holds the single source of truth (task list) and exposes methods to manipulate it. It also emits events when the data changes so other modules react to data changes.
- **render.js** focuses only on converting tasks -> DOM. This separation keeps UI concerns separate from data and behavior, making testing and maintenance easier.
- **dragdrop.js** isolates browser drag/drop quirks and wiring. It calls storage APIs to update task status; storage emits events and render updates the DOM.

This separation follows the single-responsibility principle and keeps code modular and replaceable.

## How only changed DOM elements are updated
- The renderer updates one column at a time (e.g., `renderColumn('todo')`) rather than re-rendering the whole page.
- Each column function performs a **minimal reconciliation**:
  1. Compute desired ordered list of task ids (sorted by priority).
  2. Remove DOM nodes that are no longer desired.
  3. Insert or reorder only the elements needed to match the desired list.
- Storage emits granular events (`create`, `delete`, `update`) with `fromStatus` / `toStatus`. The app listens and only re-renders the affected columns.

This keeps repainting and reflows minimal for better performance.

## Bugs fixed
- **Duplicate/Colliding IDs**: IDs now use `crypto.randomUUID()` where available; falls back to a high-entropy `Date.now() + random` string. This prevents duplicate IDs created quickly.
- **Wrong deletion**: Deletion always matches tasks by strict `id` equality (no assumptions about order or index). That prevents accidental deletions when IDs previously collided.
- **Drag-drop losing ID**: DataTransfer now sets both `text/plain` and `text` as the data payload. The code validates the id and checks storage before updating; errors are logged and ignored instead of throwing.

## Task Priority feature
- New tasks have a `priority` property: `High`, `Medium`, `Low`.
- The UI includes a priority dropdown when creating a task.
- Tasks in each column are auto-sorted: High → Medium → Low (ties resolved by createdAt descending).

## One feature I'd add next
**Persistent per-user boards + sync.**  
Implement a simple backend (or Firebase) to store tasks per user. On login, fetch tasks and merge local changes. To implement:
- Add an authentication flow (e.g., Firebase Auth or OAuth).
- On every storage change, also send a delta to backend (create/update/delete).
- Implement simple conflict resolution: last-write-wins or vector-clock for more advanced merging.

---

Good luck — everything is modular and ready. If you want, I can:
- Zip these files into one download,
- Convert modules to a bundle for older browsers,
- Or add tests / improved styles.
Which next? 🙂
