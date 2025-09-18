// dragdrop.js
// Handles drag & drop behavior and wiring draggables.
// Exports: init(storage, render) and refreshDraggables()

let StorageRef = null
let RenderRef = null

export function init(storage, render) {
  StorageRef = storage
  RenderRef = render

  // expose a global mini-API for render to call (delete)
  window.StorageAPI = {
    deleteTask: (id) => storage.deleteTask(id),
    updateTaskStatus: (id, status) => storage.updateTaskStatus(id, status)
  }

  // setup drop targets
  document.querySelectorAll('.dropzone').forEach(zone => {
    zone.addEventListener('dragover', onDragOver)
    zone.addEventListener('drop', onDrop)
  })

  refreshDraggables()
}

function onDragOver(e) {
  e.preventDefault()
  e.dataTransfer.dropEffect = 'move'
}

function onDrop(e) {
  e.preventDefault()
  // read id robustly
  let id = e.dataTransfer.getData('text/plain') || e.dataTransfer.getData('text') || ''
  id = id.trim()
  if (!id) {
    console.warn('No task id found on drop.')
    return
  }
  const zone = e.currentTarget
  const newStatus = zone.dataset.status || zone.id
  const task = StorageRef.getTaskById(id)
  if (!task) {
    console.error('Dropped task not found (id):', id)
    return
  }
  StorageRef.updateTaskStatus(id, newStatus)
}

export function refreshDraggables() {
  // make sure each .task element is draggable and has correct dataTransfer set on dragstart
  document.querySelectorAll('.task').forEach(el => {
    el.draggable = true
    el.removeEventListener('dragstart', onDragStart)
    el.addEventListener('dragstart', onDragStart)
    el.addEventListener('dragend', onDragEnd)
  })
}

function onDragStart(e) {
  const el = e.currentTarget
  const id = el.dataset.id
  e.dataTransfer.effectAllowed = 'move'
  // set both text/plain and text for compatibility
  e.dataTransfer.setData('text/plain', id)
  e.dataTransfer.setData('text', id)
  el.classList.add('dragging')
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging')
}
