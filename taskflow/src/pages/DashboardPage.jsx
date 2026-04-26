import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTasks } from '../hooks/useTasks'
import { useAuth } from '../hooks/useAuth'
import Button from '../components/ui/Button'
import Modal from '../components/ui/Modal'
import Input from '../components/ui/Input'
import { useToast } from '../components/ui/Toast'
import { Plus, LayoutGrid, Trash2, Edit2, ArrowRight } from 'lucide-react'
import { BOARD_COLORS } from '../utils/helpers'
import styles from './DashboardPage.module.css'

export default function DashboardPage() {
  const { boards, loadingBoards, fetchBoards, createBoard, updateBoard, deleteBoard } = useTasks()
  const { user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const [showCreate, setShowCreate] = useState(false)
  const [editBoard, setEditBoard] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', color: BOARD_COLORS[0] })
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  useEffect(() => { fetchBoards() }, [fetchBoards])

  const openCreate = () => {
    setForm({ name: '', description: '', color: BOARD_COLORS[0] })
    setFormErrors({})
    setShowCreate(true)
  }

  const openEdit = (board, e) => {
    e.stopPropagation()
    setEditBoard(board)
    setForm({ name: board.name, description: board.description || '', color: board.color || BOARD_COLORS[0] })
    setFormErrors({})
  }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Board name is required'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    setSaving(true)
    try {
      if (editBoard) {
        await updateBoard(editBoard.id, form)
        toast('Board updated!', 'success')
        setEditBoard(null)
      } else {
        const board = await createBoard(form)
        toast('Board created!', 'success')
        setShowCreate(false)
        navigate(`/board/${board.id}`)
      }
    } catch (err) {
      toast(err.response?.data?.message || 'Something went wrong', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteBoard(id)
      toast('Board deleted', 'success')
      setDeleteConfirm(null)
    } catch {
      toast('Failed to delete board', 'error')
    }
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <div>
          <p className={styles.greeting}>{greeting}, {user?.name?.split(' ')[0]} 👋</p>
          <h1 className={styles.title}>Your Boards</h1>
          <p className={styles.subtitle}>{boards.length} workspace{boards.length !== 1 ? 's' : ''} · Manage your projects</p>
        </div>
        <Button icon={<Plus size={16} />} onClick={openCreate} size="lg">New Board</Button>
      </div>

      {loadingBoards ? (
        <div className={styles.loading}>
          {[1,2,3].map(i => <div key={i} className={styles.skeleton} />)}
        </div>
      ) : boards.length === 0 ? (
        <div className={styles.empty}>
          <div className={styles.emptyIcon}><LayoutGrid size={36} /></div>
          <h3>No boards yet</h3>
          <p>Create your first board to start organizing tasks</p>
          <Button onClick={openCreate} icon={<Plus size={16} />}>Create Board</Button>
        </div>
      ) : (
        <div className={styles.grid}>
          {boards.map(board => (
            <div key={board.id} className={styles.boardCard} onClick={() => navigate(`/board/${board.id}`)}>
              <div className={styles.cardAccent} style={{ background: board.color || BOARD_COLORS[0] }} />
              <div className={styles.cardBody}>
                <div className={styles.cardHeader}>
                  <div className={styles.boardDot} style={{ background: board.color || BOARD_COLORS[0] }} />
                  <div className={styles.cardActions}>
                    <button className={styles.iconBtn} onClick={(e) => openEdit(board, e)} title="Edit"><Edit2 size={14} /></button>
                    <button className={`${styles.iconBtn} ${styles.danger}`} onClick={(e) => { e.stopPropagation(); setDeleteConfirm(board) }} title="Delete"><Trash2 size={14} /></button>
                  </div>
                </div>
                <h3 className={styles.boardName}>{board.name}</h3>
                {board.description && <p className={styles.boardDesc}>{board.description}</p>}
                <div className={styles.cardFooter}>
                  <span className={styles.taskCount}>{board.task_count || 0} tasks</span>
                  <ArrowRight size={14} className={styles.arrow} />
                </div>
              </div>
            </div>
          ))}
          <button className={styles.addCard} onClick={openCreate}>
            <Plus size={24} />
            <span>New Board</span>
          </button>
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal isOpen={showCreate || !!editBoard} onClose={() => { setShowCreate(false); setEditBoard(null) }} title={editBoard ? 'Edit Board' : 'Create Board'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input label="Board Name" placeholder="e.g. Product Roadmap" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} error={formErrors.name} autoFocus />
          <Input label="Description (optional)" placeholder="What's this board for?" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: 8 }}>Color</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {BOARD_COLORS.map(c => (
                <button key={c} type="button"
                  style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.color === c ? '2px solid white' : '2px solid transparent', cursor: 'pointer', boxShadow: form.color === c ? `0 0 0 2px ${c}` : 'none', transition: 'all 0.15s' }}
                  onClick={() => setForm(p => ({ ...p, color: c }))}
                />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <Button type="button" variant="secondary" onClick={() => { setShowCreate(false); setEditBoard(null) }}>Cancel</Button>
            <Button type="submit" loading={saving}>{editBoard ? 'Save Changes' : 'Create Board'}</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete Board" size="sm">
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
          Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{deleteConfirm?.name}</strong>? This will delete all tasks inside it.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => handleDelete(deleteConfirm.id)}>Delete Board</Button>
        </div>
      </Modal>
    </div>
  )
}
