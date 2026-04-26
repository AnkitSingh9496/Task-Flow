import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { LogOut, LayoutDashboard, Zap, User } from 'lucide-react'
import styles from './Navbar.module.css'
import { getInitials } from '../../utils/helpers'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Link to="/dashboard" className={styles.logo}>
          <span className={styles.logoIcon}><Zap size={16} /></span>
          <span className={styles.logoText}>TaskFlow</span>
        </Link>

        <div className={styles.links}>
          <Link to="/dashboard" className={[styles.link, location.pathname === '/dashboard' && styles.active].filter(Boolean).join(' ')}>
            <LayoutDashboard size={15} />
            Dashboard
          </Link>
        </div>

        <div className={styles.right}>
          <div className={styles.userInfo}>
            <div className={styles.avatar}>{getInitials(user?.name)}</div>
            <span className={styles.userName}>{user?.name}</span>
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout} title="Sign out">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </nav>
  )
}
