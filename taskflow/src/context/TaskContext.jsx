import { createContext, useState, useCallback, useRef } from 'react'
import { boardsAPI, tasksAPI } from '../services/api'

export const TaskContext = createContext(null)

const COLUMNS = ['todo', 'inprogress', 'review', 'done']

export function TaskProvider({ children }) {
  const [boards, setBoards] = useState([])
  const [currentBoard, setCurrentBoard] = useState(null)
  const [tasks, setTasks] = useState({})
  const [loadingBoards, setLoadingBoards] = useState(false)
  const [loadingTasks, setLoadingTasks] = useState(false)
  const [error, setError] = useState(null)

  const fetchBoards = useCallback(async () => {
    setLoadingBoards(true)
    setError(null)
    try {
      const res = await boardsAPI.getAll()
      setBoards(res.data)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load boards')
    } finally {
      setLoadingBoards(false)
    }
  }, [])

  const fetchBoard = useCallback(async (id) => {
    try {
      const res = await boardsAPI.getOne(id)
      setCurrentBoard(res.data)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load board')
    }
  }, [])

  const fetchTasks = useCallback(async (boardId) => {
    setLoadingTasks(true)
    try {
      const res = await tasksAPI.getByBoard(boardId)
      const grouped = {}
      COLUMNS.forEach(col => { grouped[col] = [] })
      res.data.forEach(task => {
        if (grouped[task.status]) grouped[task.status].push(task)
      })
      COLUMNS.forEach(col => {
        grouped[col].sort((a, b) => a.position - b.position)
      })
      setTasks(grouped)
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to load tasks')
    } finally {
      setLoadingTasks(false)
    }
  }, [])

  const createBoard = useCallback(async (data) => {
    const res = await boardsAPI.create(data)
    setBoards(prev => [...prev, res.data])
    return res.data
  }, [])

  const updateBoard = useCallback(async (id, data) => {
    const res = await boardsAPI.update(id, data)
    setBoards(prev => prev.map(b => b.id === id ? res.data : b))
    if (currentBoard?.id === id) setCurrentBoard(res.data)
    return res.data
  }, [currentBoard])

  const deleteBoard = useCallback(async (id) => {
    await boardsAPI.delete(id)
    setBoards(prev => prev.filter(b => b.id !== id))
    if (currentBoard?.id === id) setCurrentBoard(null)
  }, [currentBoard])

  const createTask = useCallback(async (boardId, data) => {
    const res = await tasksAPI.create(boardId, data)
    const task = res.data
    setTasks(prev => ({
      ...prev,
      [task.status]: [...(prev[task.status] || []), task]
    }))
    return task
  }, [])

  const updateTask = useCallback(async (boardId, taskId, data) => {
    const res = await tasksAPI.update(boardId, taskId, data)
    const updated = res.data
    setTasks(prev => {
      const next = {}
      COLUMNS.forEach(col => { next[col] = (prev[col] || []).filter(t => t.id !== taskId) })
      next[updated.status] = [...(next[updated.status] || []), updated]
        .sort((a, b) => a.position - b.position)
      return next
    })
    return updated
  }, [])

  const deleteTask = useCallback(async (boardId, taskId, status) => {
    await tasksAPI.delete(boardId, taskId)
    setTasks(prev => ({
      ...prev,
      [status]: (prev[status] || []).filter(t => t.id !== taskId)
    }))
  }, [])

  const moveTask = useCallback(async (boardId, taskId, sourceCol, destCol, newIndex) => {
    // Optimistic update
    setTasks(prev => {
      const next = { ...prev }
      COLUMNS.forEach(col => { next[col] = [...(prev[col] || [])] })
      const task = next[sourceCol].find(t => t.id === taskId)
      if (!task) return prev
      next[sourceCol] = next[sourceCol].filter(t => t.id !== taskId)
      const updatedTask = { ...task, status: destCol }
      next[destCol].splice(newIndex, 0, updatedTask)
      return next
    })
    try {
      await tasksAPI.update(boardId, taskId, { status: destCol, position: newIndex })
    } catch {
      // Revert on error
      fetchTasks(boardId)
    }
  }, [fetchTasks])

  return (
    <TaskContext.Provider value={{
      boards, currentBoard, tasks, loadingBoards, loadingTasks, error,
      fetchBoards, fetchBoard, fetchTasks,
      createBoard, updateBoard, deleteBoard,
      createTask, updateTask, deleteTask, moveTask,
      COLUMNS
    }}>
      {children}
    </TaskContext.Provider>
  )
}
