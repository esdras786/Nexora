import { useState, forwardRef } from 'react'
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import styles from './Input.module.css'

/**
 * Nexora Input Component
 *
 * @param {'text'|'email'|'password'|'number'|'tel'|'textarea'} type
 * @param {string} label
 * @param {string} placeholder
 * @param {string} error   - message d'erreur (active l'état error)
 * @param {string} success - message de succès (active l'état success)
 * @param {string} helper  - texte d'aide sous le champ
 * @param {ReactNode} iconLeft
 * @param {ReactNode} iconRight
 * @param {boolean} disabled
 * @param {string} id - requis pour l'accessibilité
 */
const Input = forwardRef(({
  type = 'text',
  label,
  placeholder,
  error,
  success,
  helper,
  iconLeft,
  iconRight,
  disabled = false,
  id,
  className = '',
  rows = 4,
  ...rest
}, ref) => {
  const [showPassword, setShowPassword] = useState(false)

  const isPassword  = type === 'password'
  const isTextarea  = type === 'textarea'
  const inputType   = isPassword ? (showPassword ? 'text' : 'password') : type
  const hasIconLeft = Boolean(iconLeft)
  const hasIconRight = Boolean(iconRight) || isPassword

  // État visuel du wrapper
  const stateClass = error
    ? styles.error
    : success
    ? styles.success
    : ''

  const containerClasses = [
    styles.inputContainer,
    hasIconLeft  ? styles.hasIconLeft  : '',
    hasIconRight ? styles.hasIconRight : '',
  ]
    .filter(Boolean)
    .join(' ')

  const inputClasses = [
    isTextarea ? styles.textarea : styles.input,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const InputTag = isTextarea ? 'textarea' : 'input'

  return (
    <div className={`${styles.wrapper} ${stateClass}`}>
      {/* Label */}
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}

      {/* Input Container */}
      <div className={containerClasses}>
        {/* Icon Left */}
        {iconLeft && (
          <span className={styles.iconLeft} aria-hidden="true">
            {iconLeft}
          </span>
        )}

        {/* Input / Textarea */}
        <InputTag
          id={id}
          ref={ref}
          type={isTextarea ? undefined : inputType}
          placeholder={placeholder}
          disabled={disabled}
          rows={isTextarea ? rows : undefined}
          className={inputClasses}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error ? `${id}-error` :
            success ? `${id}-success` :
            helper ? `${id}-helper` :
            undefined
          }
          {...rest}
        />

        {/* Password Toggle */}
        {isPassword && (
          <button
            type="button"
            className={styles.togglePassword}
            onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
            tabIndex={-1}
          >
            {showPassword
              ? <EyeOff size={16} />
              : <Eye size={16} />
            }
          </button>
        )}

        {/* Icon Right (non-password) */}
        {iconRight && !isPassword && (
          <span className={styles.iconRight} aria-hidden="true">
            {iconRight}
          </span>
        )}
      </div>

      {/* Messages */}
      {error && (
        <span id={`${id}-error`} className={styles.errorText} role="alert">
          <AlertCircle size={13} />
          {error}
        </span>
      )}

      {!error && success && (
        <span id={`${id}-success`} className={styles.successText}>
          <CheckCircle size={13} />
          {success}
        </span>
      )}

      {!error && !success && helper && (
        <span id={`${id}-helper`} className={styles.helperText}>
          {helper}
        </span>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
