import { useState, useEffect } from 'react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input, { Textarea, Select } from '../ui/Input'

const COLUMNS = ['todo', 'inprogress', 'review', 'done']
const COL_LABELS = { todo: 'To Do', inprogress: 'In Progress', review: 'In Review', done: 'Done' }

export default function TaskModal({ isOpen, onClose, onSubmit, task, defaultStatus }) {
  const [form, setForm] = useState({
    title: '', description: '', priority: 'medium',
    status: defaultStatus || 'todo', due_date: '', tags: ''
  })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (task) {
        setForm({
          title: task.title || '',
          description: task.description || '',
          priority: task.priority || 'medium',
          status: task.status || 'todo',
          due_date: task.due_date ? task.due_date.slice(0, 10) : '',
          tags: task.tags?.join(', ') || ''
        })
      } else {
        setForm({ title: '', description: '', priority: 'medium', status: defaultStatus || 'todo', due_date: '', tags: '' })
      }
      setErrors({})
    }
  }, [task, defaultStatus, isOpen])

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Title is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSaving(true)
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        due_date: form.due_date || null,
      }
      await onSubmit(payload)
      onClose()
    } catch (err) {
      setErrors({ api: err.response?.data?.message || 'Failed to save task' })
    } finally {
      setSaving(false)
    }
  }

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task ? 'Edit Task' : 'Create Task'}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {errors.api && (
          <div style={{ background: 'var(--danger-bg)', border: '1px solid rgba(255,94,94,0.2)', borderRadius: 'var(--radius-md)', padding: '10px 14px', color: 'var(--danger)', fontSize: 13 }}>
            {errors.api}
          </div>
        )}
        <Input label="Task Title *" placeholder="What needs to be done?" value={form.title} onChange={set('title')} error={errors.title} autoFocus />
        <Textarea label="Description" placeholder="Add more details..." value={form.description} onChange={set('description')} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Select label="Status" value={form.status} onChange={set('status')}>
            {COLUMNS.map(c => <option key={c} value={c}>{COL_LABELS[c]}</option>)}
          </Select>
          <Select label="Priority" value={form.priority} onChange={set('priority')}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </Select>
        </div>
        <Input label="Due Date" type="date" value={form.due_date} onChange={set('due_date')} />
        <Input label="Tags (comma-separated)" placeholder="design, frontend, bug" value={form.tags} onChange={set('tags')} helper="e.g. frontend, bug, urgent" />
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={saving}>{task ? 'Save Changes' : 'Create Task'}</Button>
        </div>
      </form>
    </Modal>
  )
}
