
export const emitter = new EventTarget()

const LS_KEY = 'kanban_tasks_v1'
let tasks = loadTasksFromStorage()

function loadTasksFromStorage() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (err) {
    console.error('Failed to parse tasks from storage', err)
    return []
  }
}

function persist() {
  localStorage.setItem(LS_KEY, JSON.stringify(tasks))
}

function generateId() {
  // robust unique id
  if (crypto && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.floor(Math.random()*1e9)}`
}

export function getTasks() {
  // return a shallow copy to avoid accidental external mutation
  return tasks.map(t => ({ ...t }))
}

export function loadTasks() {
  tasks = loadTasksFromStorage()
  emitter.dispatchEvent(new CustomEvent('change', { detail: { type: 'load' } }))
  return getTasks()
}

export function createTask({ title, priority = 'Medium', status = 'todo' }) {
  const task = {
    id: generateId(),
    title,
    priority,
    status,
    createdAt: Date.now()
  }
  tasks.push(task)
  persist()
  emitter.dispatchEvent(new CustomEvent('change', { detail: { type: 'create', task } }))
  return { ...task }
}

export function deleteTask(id) {
  const idx = tasks.findIndex(t => t.id === id)
  if (idx === -1) return false
  const [removed] = tasks.splice(idx, 1)
  persist()
  emitter.dispatchEvent(new CustomEvent('change', { detail: { type: 'delete', task: removed, fromStatus: removed.status } }))
  return true
}

export function updateTask(id, updates = {}) {
  const t = tasks.find(x => x.id === id)
  if (!t) return null
  const oldStatus = t.status
  Object.assign(t, updates)
  persist()
  emitter.dispatchEvent(new CustomEvent('change', { detail: { type: 'update', task: { ...t }, fromStatus: oldStatus, toStatus: t.status } }))
  return { ...t }
}

export function updateTaskStatus(id, newStatus) {
  const t = tasks.find(x => x.id === id)
  if (!t) return null
  const oldStatus = t.status
  if (oldStatus === newStatus) return { ...t }
  t.status = newStatus
  persist()
  emitter.dispatchEvent(new CustomEvent('change', { detail: { type: 'update', task: { ...t }, fromStatus: oldStatus, toStatus: newStatus } }))
  return { ...t }
}

export function clearAll() {
  tasks = []
  persist()
  emitter.dispatchEvent(new CustomEvent('change', { detail: { type: 'clear' } }))
}

export function getTaskById(id) {
  const t = tasks.find(x => x.id === id)
  return t ? { ...t } : null
}
