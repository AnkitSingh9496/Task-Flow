import Navbar from './Navbar'
import styles from './Layout.module.css'
import { ToastProvider } from '../ui/Toast'

export default function Layout({ children }) {
  return (
    <ToastProvider>
      <div className={styles.layout}>
        <Navbar />
        <main className={styles.main}>{children}</main>
      </div>
    </ToastProvider>
  )
}
