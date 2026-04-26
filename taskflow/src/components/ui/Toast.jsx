import { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, XCircle, AlertCircle, Info, X } from 'lucide-react'
import styles from './Toast.module.css'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const addToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ toast: addToast }}>
      {children}
      <div className={styles.container}>
        {toasts.map(t => (
          <div key={t.id} className={[styles.toast, styles[t.type]].join(' ')}>
            <span className={styles.icon}>
              {t.type === 'success' && <CheckCircle size={16} />}
              {t.type === 'error' && <XCircle size={16} />}
              {t.type === 'warning' && <AlertCircle size={16} />}
              {t.type === 'info' && <Info size={16} />}
            </span>
            <span className={styles.message}>{t.message}</span>
            <button className={styles.dismiss} onClick={() => removeToast(t.id)}><X size={14} /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)?.toast || (() => {})
}
