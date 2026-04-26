import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { DragDropContext } from '@hello-pangea/dnd'
import { useTasks } from '../hooks/useTasks'
import { useToast } from '../components/ui/Toast'
import Column from '../components/board/Column'
import TaskModal from '../components/board/TaskModal'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { ArrowLeft, Plus, Search, Filter, X, SlidersHorizontal } from 'lucide-react'
import { PRIORITY_LABELS } from '../utils/helpers'
import styles from './BoardPage.module.css'

const COLUMNS = ['todo', 'inprogress', 'review', 'done']

export default function BoardPage() {
  const { boardId } = useParams()
  const navigate = useNavigate()
  const toast = useToast()
  const { currentBoard, tasks, loadingTasks, fetchBoard, fetchTasks, createTask, updateTask, deleteTask, moveTask } = useTasks()

  const [taskModal, setTaskModal] = useState({ open: false, task: null, defaultStatus: 'todo' })
  const [deleteModal, setDeleteModal] = useState({ open: false, task: null })
  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    fetchBoard(boardId)
    fetchTasks(boardId)
  }, [boardId])

  // Keyboard shortcut: N to add task
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'n' && !e.target.closest('input, textarea, select')) {
        setTaskModal({ open: true, task: null, defaultStatus: 'todo' })
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  const onDragEnd = useCallback((result) => {
    const { draggableId, source, destination } = result
    if (!destination) return
    if (source.droppableId === destination.droppableId && source.index === destination.index) return

    moveTask(boardId, parseInt(draggableId), source.droppableId, destination.droppableId, destination.index)
  }, [boardId, moveTask])

  const handleAddTask = (status) => setTaskModal({ open: true, task: null, defaultStatus: status })
  const handleEditTask = (task) => setTaskModal({ open: true, task, defaultStatus: task.status })

  const handleTaskSubmit = async (data) => {
    if (taskModal.task) {
      await updateTask(boardId, taskModal.task.id, data)
      toast('Task updated!', 'success')
    } else {
      await createTask(boardId, data)
      toast('Task created!', 'success')
    }
  }

  const handleDeleteTask = async () => {
    if (!deleteModal.task) return
    try {
      await deleteTask(boardId, deleteModal.task.id, deleteModal.task.status)
      toast('Task deleted', 'success')
      setDeleteModal({ open: false, task: null })
    } catch {
      toast('Failed to delete task', 'error')
    }
  }

  const getFilteredTasks = (col) => {
    let list = tasks[col] || []
    if (search) list = list.filter(t => t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase()))
    if (filterPriority) list = list.filter(t => t.priority === filterPriority)
    return list
  }

  const totalTasks = COLUMNS.reduce((acc, col) => acc + (tasks[col]?.length || 0), 0)
  const hasFilters = search || filterPriority

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <button className={styles.backBtn} onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className={styles.breadcrumb}>My Boards</div>
            <h1 className={styles.boardTitle}>{currentBoard?.name || '...'}</h1>
          </div>
          {currentBoard?.color && (
            <div className={styles.boardDot} style={{ background: currentBoard.color }} />
          )}
        </div>
        <div className={styles.headerRight}>
          <div className={styles.stats}>
            <span className={styles.statItem}><strong>{totalTasks}</strong> tasks</span>
            <span className={styles.statItem}><strong>{tasks.done?.length || 0}</strong> done</span>
          </div>
          <div className={styles.searchWrap}>
            <Search size={14} className={styles.searchIcon} />
            <input
              className={styles.searchInput}
              placeholder="Search tasks… (N to add)"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && <button className={styles.clearSearch} onClick={() => setSearch('')}><X size={12} /></button>}
          </div>
          <button className={[styles.filterBtn, showFilters && styles.filterActive].join(' ')} onClick={() => setShowFilters(p => !p)}>
            <SlidersHorizontal size={15} />
            {hasFilters && <span className={styles.filterDot} />}
          </button>
          <Button icon={<Plus size={15} />} onClick={() => handleAddTask('todo')} size="sm">Add Task</Button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className={styles.filters}>
          <span className={styles.filterLabel}>Filter by priority:</span>
          {['', 'high', 'medium', 'low'].map(p => (
            <button
              key={p}
              className={[styles.filterChip, filterPriority === p && styles.filterChipActive].join(' ')}
              onClick={() => setFilterPriority(p)}
            >
              {p === '' ? 'All' : PRIORITY_LABELS[p]}
            </button>
          ))}
          {hasFilters && (
            <button className={styles.clearFilters} onClick={() => { setSearch(''); setFilterPriority('') }}>
              <X size={12} /> Clear
            </button>
          )}
        </div>
      )}

      {/* Board */}
      {loadingTasks ? (
        <div className={styles.loading}>
          {COLUMNS.map(c => <div key={c} className={styles.colSkeleton} />)}
        </div>
      ) : (
        <div className={styles.boardScroll}>
          <DragDropContext onDragEnd={onDragEnd}>
            <div className={styles.board}>
              {COLUMNS.map(col => (
                <Column
                  key={col}
                  column={col}
                  tasks={getFilteredTasks(col)}
                  onAddTask={handleAddTask}
                  onEditTask={handleEditTask}
                  onDeleteTask={(task) => setDeleteModal({ open: true, task })}
                />
              ))}
            </div>
          </DragDropContext>
        </div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={taskModal.open}
        onClose={() => setTaskModal(p => ({ ...p, open: false }))}
        onSubmit={handleTaskSubmit}
        task={taskModal.task}
        defaultStatus={taskModal.defaultStatus}
      />

      {/* Delete Confirm */}
      <Modal isOpen={deleteModal.open} onClose={() => setDeleteModal({ open: false, task: null })} title="Delete Task" size="sm">
        <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
          Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>"{deleteModal.task?.title}"</strong>? This cannot be undone.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setDeleteModal({ open: false, task: null })}>Cancel</Button>
          <Button variant="danger" onClick={handleDeleteTask}>Delete Task</Button>
        </div>
      </Modal>
    </div>
  )
}
