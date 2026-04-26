import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { query } from '../db/pool.js'
import { authenticate } from '../middleware/auth.js'

const router = Router()
router.use(authenticate)

// GET /api/boards
router.get('/', async (req, res) => {
  try {
    const result = await query(
      `SELECT b.*, COUNT(t.id)::int AS task_count
       FROM boards b
       LEFT JOIN tasks t ON t.board_id = b.id
       WHERE b.owner_id = $1
       GROUP BY b.id
       ORDER BY b.created_at DESC`,
      [req.user.id]
    )
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/boards/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await query(
      'SELECT * FROM boards WHERE id = $1 AND owner_id = $2',
      [req.params.id, req.user.id]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Board not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/boards
router.post('/',
  body('name').trim().notEmpty().withMessage('Board name is required'),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
    try {
      const { name, description, color } = req.body
      const result = await query(
        'INSERT INTO boards (name, description, color, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
        [name, description || null, color || '#7c6aff', req.user.id]
      )
      res.status(201).json(result.rows[0])
    } catch (err) {
      res.status(500).json({ message: 'Server error' })
    }
  }
)

// PUT /api/boards/:id
router.put('/:id', async (req, res) => {
  try {
    const { name, description, color } = req.body
    const result = await query(
      `UPDATE boards SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        color = COALESCE($3, color)
       WHERE id = $4 AND owner_id = $5 RETURNING *`,
      [name, description, color, req.params.id, req.user.id]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Board not found' })
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// DELETE /api/boards/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await query(
      'DELETE FROM boards WHERE id = $1 AND owner_id = $2 RETURNING id',
      [req.params.id, req.user.id]
    )
    if (!result.rows.length) return res.status(404).json({ message: 'Board not found' })
    res.json({ message: 'Board deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

export default router
