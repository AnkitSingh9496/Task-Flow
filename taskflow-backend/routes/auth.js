import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { body, validationResult } from 'express-validator'
import { query } from '../db/pool.js'
import { authenticate, generateToken } from '../middleware/auth.js'

const router = Router()

// POST /api/auth/register
router.post('/register',
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
    try {
      const { name, email, password } = req.body
      const exists = await query('SELECT id FROM users WHERE email = $1', [email])
      if (exists.rows.length) return res.status(409).json({ message: 'Email already registered' })
      const hashed = await bcrypt.hash(password, 12)
      const result = await query(
        'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email',
        [name, email, hashed]
      )
      const user = result.rows[0]
      const token = generateToken(user.id)
      res.status(201).json({ token, user })
    } catch (err) {
      console.error('Register error:', err)
      res.status(500).json({ message: 'Server error' })
    }
  }
)

// POST /api/auth/login
router.post('/login',
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req)
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Invalid credentials' })
    try {
      const { email, password } = req.body
      const result = await query('SELECT * FROM users WHERE email = $1', [email])
      const user = result.rows[0]
      if (!user) return res.status(401).json({ message: 'Invalid email or password' })
      const valid = await bcrypt.compare(password, user.password)
      if (!valid) return res.status(401).json({ message: 'Invalid email or password' })
      const token = generateToken(user.id)
      const { password: _, ...userData } = user
      res.json({ token, user: userData })
    } catch (err) {
      console.error('Login error:', err)
      res.status(500).json({ message: 'Server error' })
    }
  }
)

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  res.json(req.user)
})

// POST /api/auth/logout
router.post('/logout', authenticate, (req, res) => {
  res.json({ message: 'Logged out successfully' })
})

export default router
