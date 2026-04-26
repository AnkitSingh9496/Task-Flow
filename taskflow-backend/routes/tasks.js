import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { query } from '../db/pool.js'
import { authenticate } from '../middleware/auth.js'

const router = Router({ mergeParams: true })
router.use(authenticate)

// Helper: verify board ownership
async function verifyBoard(boardId, userId) {
  const r = await query('SELECT id FROM boards WHERE id = $1 AND owner_id = $2', [boardId, userId])
  return r.rows.length > 0
}

// GET /api/boards/:boardId/tasks
router.get('/', async (req, res) => {
  try {
    const { boardId } = req.params
    if (!await verifyBoard(boardId, req.user.id)) return res.status(404).json({ message: 'Board not found' })
    const result = await query(
      `SELECT t.*, u.name AS assignee_name
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assignee_id
       WHERE t.board_id = $1
       ORDER BY t.status, t.position ASC`,
      [boardId]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/boards/:boardId/tasks
router.post('/',
  body('title').trim().notEmpty().withMessage('Title is required'),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
    try {
      const { boardId } = req.params
      if (!await verifyBoard(boardId, req.user.id)) return res.status(404).json({ message: 'Board not found' })
      const { title, description, status = 'todo', priority = 'medium', due_date, tags = [] } = req.body
      // Get next position
      const posResult = await query(
        'SELECT COALESCE(MAX(position), -1) + 1 AS next_pos FROM tasks WHERE board_id = $1 AND status = $2',
        [boardId, status]
      )
      const position = posResult.rows[0].next_pos
      const result = await query(
        `INSERT INTO tasks (board_id, title, description, status, priority, position, due_date, tags, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [boardId, title, description || null, status, priority, position, due_date || null, tags, req.user.id]
      )
      res.status(201).json(result.rows[0])
    } catch (err) {
      console.error(err)
      res.status(500).json({ message: 'Server error' })
    }
  }
)

// PUT /api/boards/:boardId/tasks/:taskId
router.put('/:taskId', async (req, res) => {
  try {
    const { boardId, taskId } = req.params
    if (!await verifyBoard(boardId, req.user.id)) return res.status(404).json({ message: 'Board not found' })
    const { title, description, status, priority, position, due_date, tags } = req.body
    const result = await query(
      `UPDATE tasks SET
        title       = COALESCE($1, title),
        description = COALESCE($2, description),
        status      = COALESCE($3, status),
        priority    = COALESCE($4, priority),
        position    = COALESCE($5, position),
        due_date    = COALESCE($6, due_date),
        tags        = COALESCE($7, tags)
       WHERE id = $8 AND board_id = $9 RETURNING *`,
      [title, description, status, priority, position, due_date, tags, taskId, boardId]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Task not found' })
    res.json(result.rows[0])
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/boards/:boardId/tasks/:taskId
router.delete('/:taskId', async (req, res) => {
  try {
    const { boardId, taskId } = req.params
    if (!await verifyBoard(boardId, req.user.id)) return res.status(404).json({ message: 'Board not found' })
    const result = await query(
      'DELETE FROM tasks WHERE id = $1 AND board_id = $2 RETURNING id',
      [taskId, boardId]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Task not found' })
    res.json({ message: 'Task deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/boards/:boardId/tasks/reorder
router.post('/reorder', async (req, res) => {
  try {
    const { boardId } = req.params
    if (!await verifyBoard(boardId, req.user.id)) return res.status(404).json({ message: 'Board not found' })
    const { tasks } = req.body // [{ id, status, position }]
    const client = await (await import('../db/pool.js')).default.connect()
    try {
      await client.query('BEGIN')
      for (const t of tasks) {
        await client.query(
          'UPDATE tasks SET status = $1, position = $2 WHERE id = $3 AND board_id = $4',
          [t.status, t.position, t.id, boardId]
        )
      }
      await client.query('COMMIT')
      res.json({ message: 'Reordered' })
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
