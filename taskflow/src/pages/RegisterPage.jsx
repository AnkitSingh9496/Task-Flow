import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { Mail, Lock, User, Zap, Eye, EyeOff } from 'lucide-react'
import styles from './Auth.module.css'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [apiError, setApiError] = useState('')

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 8) e.password = 'Minimum 8 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const e2 = validate()
    if (Object.keys(e2).length) { setErrors(e2); return }
    setLoading(true); setApiError('')
    try {
      await register(form.name, form.email, form.password)
      navigate('/dashboard')
    } catch (err) {
      setApiError(err.response?.data?.message || 'Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div className={styles.page}>
      <div className={styles.bg}>
        <div className={styles.glow1} />
        <div className={styles.glow2} />
        <div className={styles.grid} />
      </div>
      <div className={styles.card}>
        <div className={styles.header}>
          <div className={styles.logoWrap}>
            <span className={styles.logoIcon}><Zap size={20} /></span>
            <span className={styles.logoName}>TaskFlow</span>
          </div>
          <h1 className={styles.title}>Create account</h1>
          <p className={styles.subtitle}>Start managing your tasks today</p>
        </div>

        {apiError && <div className={styles.alert}>{apiError}</div>}

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <Input label="Full Name" type="text" placeholder="John Doe" value={form.name} onChange={set('name')} error={errors.name} icon={<User size={15} />} />
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} error={errors.email} icon={<Mail size={15} />} />
          <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="At least 8 characters" value={form.password} onChange={set('password')} error={errors.password} icon={<Lock size={15} />}
            rightElement={<button type="button" className={styles.eyeBtn} onClick={() => setShowPass(p => !p)}>{showPass ? <EyeOff size={15} /> : <Eye size={15} />}</button>}
          />
          <Input label="Confirm Password" type={showPass ? 'text' : 'password'} placeholder="Repeat your password" value={form.confirm} onChange={set('confirm')} error={errors.confirm} icon={<Lock size={15} />} />
          <Button type="submit" fullWidth size="lg" loading={loading}>Create Account</Button>
        </form>

        <p className={styles.footer}>
          Already have an account? <Link to="/login" className={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
