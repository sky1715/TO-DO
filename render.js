

let StorageRef = null

const PRIORITY_ORDER = { High: 1, Medium: 2, Low: 3 }

export function initRender(storage) {
  StorageRef = storage
  renderAll()
}

export function renderAll() {
  renderColumn('todo')
  renderColumn('inprogress')
  renderColumn('done')
  updateCounts()
}

function sortTasks(tasks) {
  return tasks.slice().sort((a, b) => {
    const pa = PRIORITY_ORDER[a.priority] || 99
    const pb = PRIORITY_ORDER[b.priority] || 99
    if (pa !== pb) return pa - pb
    // fallback: newer first
    return b.createdAt - a.createdAt
  })
}

export function renderColumn(status) {
  if (!StorageRef) return
  const container = document.getElementById(status)
  if (!container) return

  // get tasks for column
  const tasks = StorageRef.getTasks().filter(t => t.status === status)
  const ordered = sortTasks(tasks)

 
  // 1) Build ordered list of ids we want
  const desiredIds = ordered.map(t => t.id)
  // 2) Current DOM child ids
  const currentEls = Array.from(container.children).filter(n => n.dataset && n.dataset.id)
  const currentIds = currentEls.map(el => el.dataset.id)

  // Remove elements not desired
  for (const el of currentEls) {
    if (!desiredIds.includes(el.dataset.id)) {
      el.remove()
    }
  }

  // Ensure elements exist and are in the correct order
  for (let i = 0; i < desiredIds.length; i++) {
    const id = desiredIds[i]
    let el = container.querySelector(`[data-id="${id}"]`)
    if (!el) {
      // create and append
      const task = ordered.find(t => t.id === id)
      el = createTaskElement(task)
      container.appendChild(el)
    } else {
      // reinsert in correct position if necessary
      const ref = container.children[i]
      if (ref !== el) {
        container.insertBefore(el, ref || null)
      }
      // update content in case something changed
      const task = ordered.find(t => t.id === id)
      updateTaskElement(el, task)
    }
  }
}

export function renderTaskFullRefresh() {
  // fallback full refresh
  document.querySelectorAll('.dropzone').forEach(z => z.innerHTML = '')
  renderAll()
}

export function updateCounts() {
  const tasks = StorageRef.getTasks()
  const counts = {
    todo: tasks.filter(t => t.status === 'todo').length,
    inprogress: tasks.filter(t => t.status === 'inprogress').length,
    done: tasks.filter(t => t.status === 'done').length
  }
  document.getElementById('count-todo').textContent = `(${counts.todo})`
  document.getElementById('count-inprogress').textContent = `(${counts.inprogress})`
  document.getElementById('count-done').textContent = `(${counts.done})`
}

export function createTaskElement(task) {
  const div = document.createElement('div')
  div.className = 'task'
  div.draggable = true
  div.dataset.id = task.id
  div.dataset.status = task.status

  const left = document.createElement('div')
  left.style.display = 'flex'
  left.style.alignItems = 'center'

  const title = document.createElement('span')
  title.textContent = task.title
  title.style.marginRight = '8px'

  const badge = document.createElement('span')
  badge.className = `priority-badge p-${task.priority.toLowerCase()}`
  badge.textContent = task.priority

  left.appendChild(title)
  left.appendChild(badge)

  const right = document.createElement('div')
  // delete button
  const del = document.createElement('button')
  del.className = 'small-btn'
  del.title = 'Delete'
  del.textContent = '✕'
  del.addEventListener('click', (e) => {
    e.stopPropagation()
    // call storage delete (will emit change)
    if (!confirm('Delete this task?')) return
    window.StorageAPI.deleteTask(task.id)
  })

  right.appendChild(del)

  div.appendChild(left)
  div.appendChild(right)

  // drag handlers are added by dragdrop.js via refreshDraggables()
  return div
}

function updateTaskElement(el, task) {
  el.dataset.status = task.status
  // update title and badge
  const title = el.querySelector('span')
  if (title) title.textContent = task.title
  const badge = el.querySelector('.priority-badge')
  if (badge) {
    badge.textContent = task.priority
    badge.className = `priority-badge p-${task.priority.toLowerCase()}`
  }
}
