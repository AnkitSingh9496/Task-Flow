import styles from './Input.module.css'

export default function Input({
  label, error, helper, icon, rightElement,
  className = '', containerClass = '', ...props
}) {
  return (
    <div className={[styles.container, containerClass].filter(Boolean).join(' ')}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputWrap}>
        {icon && <span className={styles.icon}>{icon}</span>}
        <input
          className={[styles.input, icon && styles.hasIcon, error && styles.hasError, className].filter(Boolean).join(' ')}
          {...props}
        />
        {rightElement && <span className={styles.right}>{rightElement}</span>}
      </div>
      {error && <p className={styles.error}>{error}</p>}
      {helper && !error && <p className={styles.helper}>{helper}</p>}
    </div>
  )
}

export function Textarea({ label, error, className = '', containerClass = '', ...props }) {
  return (
    <div className={[styles.container, containerClass].filter(Boolean).join(' ')}>
      {label && <label className={styles.label}>{label}</label>}
      <textarea
        className={[styles.textarea, error && styles.hasError, className].filter(Boolean).join(' ')}
        {...props}
      />
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}

export function Select({ label, error, children, className = '', containerClass = '', ...props }) {
  return (
    <div className={[styles.container, containerClass].filter(Boolean).join(' ')}>
      {label && <label className={styles.label}>{label}</label>}
      <select className={[styles.select, error && styles.hasError, className].filter(Boolean).join(' ')} {...props}>
        {children}
      </select>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  )
}
