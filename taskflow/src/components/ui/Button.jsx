import styles from './Button.module.css'

export default function Button({
  children, variant = 'primary', size = 'md',
  loading = false, disabled = false, fullWidth = false,
  onClick, type = 'button', className = '', icon, ...props
}) {
  return (
    <button
      type={type}
      className={[styles.btn, styles[variant], styles[size], fullWidth && styles.fullWidth, loading && styles.loading, className].filter(Boolean).join(' ')}
      disabled={disabled || loading}
      onClick={onClick}
      {...props}
    >
      {loading && <span className={styles.spinner} />}
      {icon && !loading && <span className={styles.icon}>{icon}</span>}
      <span>{children}</span>
    </button>
  )
}
