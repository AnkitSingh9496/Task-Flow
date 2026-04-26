export const PRIORITY_COLORS = {
  high: 'var(--priority-high)',
  medium: 'var(--priority-medium)',
  low: 'var(--priority-low)',
}

export const PRIORITY_LABELS = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

export const COLUMN_CONFIG = {
  todo: { label: 'To Do', color: 'var(--todo)', bg: 'var(--todo-bg)', border: 'var(--todo-border)' },
  inprogress: { label: 'In Progress', color: 'var(--inprogress)', bg: 'var(--inprogress-bg)', border: 'var(--inprogress-border)' },
  review: { label: 'In Review', color: 'var(--review)', bg: 'var(--review-bg)', border: 'var(--review-border)' },
  done: { label: 'Done', color: 'var(--done)', bg: 'var(--done-bg)', border: 'var(--done-border)' },
}

export function formatDate(dateStr) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  const now = new Date()
  const diff = date - now
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  if (days < 0) return { label: `${Math.abs(days)}d overdue`, overdue: true }
  if (days === 0) return { label: 'Due today', urgent: true }
  if (days === 1) return { label: 'Due tomorrow', urgent: true }
  if (days <= 7) return { label: `Due in ${days}d`, warning: true }
  return { label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), normal: true }
}

export function getInitials(name) {
  return name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || '??'
}

export function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

export const BOARD_COLORS = [
  '#7c6aff', '#4a7fff', '#ff9f43', '#26de81', '#fd79a8',
  '#00cec9', '#a29bfe', '#fdcb6e', '#55efc4', '#fab1a0'
]
