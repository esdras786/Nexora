import { motion } from 'framer-motion'
import styles from './Button.module.css'

/**
 * Nexora Button Component
 *
 * @param {'primary'|'secondary'|'ghost'|'outline'|'danger'|'accent'} variant
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} loading  - affiche un spinner et désactive le bouton
 * @param {boolean} disabled
 * @param {boolean} fullWidth
 * @param {ReactNode} leftIcon  - icône à gauche du label
 * @param {ReactNode} rightIcon - icône à droite du label
 * @param {string} as - élément HTML rendu ('button' | 'a' | ...)
 */
const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  as: Tag = 'button',
  className = '',
  onClick,
  type = 'button',
  ...rest
}) => {
  const classNames = [
    styles.btn,
    styles[variant],
    styles[size],
    fullWidth  ? styles.fullWidth : '',
    loading    ? styles.loading   : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <motion.div
      style={{ display: fullWidth ? 'block' : 'inline-block' }}
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.97 } : {}}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
    >
      <Tag
        className={classNames}
        disabled={disabled || loading}
        onClick={onClick}
        type={Tag === 'button' ? type : undefined}
        aria-busy={loading}
        style={{ width: fullWidth ? '100%' : undefined }}
        {...rest}
      >
        {/* Spinner (loading state) */}
        {loading && <span className={styles.spinner} aria-hidden="true" />}

        {/* Left Icon */}
        {!loading && leftIcon && (
          <span className={styles.iconLeft} aria-hidden="true">
            {leftIcon}
          </span>
        )}

        {/* Label */}
        {children}

        {/* Right Icon */}
        {!loading && rightIcon && (
          <span className={styles.iconRight} aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </Tag>
    </motion.div>
  )
}

export default Button
