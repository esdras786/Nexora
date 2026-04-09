import { useEffect, useRef, useState } from 'react'
import styles from './ProgressBar.module.css'

/**
 * ProgressBar Component — barre de progression animée
 *
 * @param {number} value       - valeur de 0 à 100
 * @param {'primary'|'secondary'|'accent'|'warning'|'danger'} color
 * @param {'thin'|'default'|'thick'} height
 * @param {boolean} showLabel  - affiche le pourcentage
 * @param {boolean} animated   - active l'animation CSS au montage (IntersectionObserver)
 * @param {string} label       - label personnalisé (remplace le %)
 * @param {boolean} striped    - motif rayé animé
 */
const ProgressBar = ({
  value = 0,
  color = 'primary',
  height = 'default',
  showLabel = false,
  animated = true,
  label,
  striped = false,
  className = '',
}) => {
  const [visible, setVisible] = useState(false)
  const [displayed, setDisplayed] = useState(0)
  const barRef = useRef(null)

  const clampedValue = Math.min(100, Math.max(0, value))

  // IntersectionObserver — déclenche l'animation à l'entrée dans le viewport
  useEffect(() => {
    if (!animated) {
      setVisible(true)
      setDisplayed(clampedValue)
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          observer.disconnect()
        }
      },
      { threshold: 0.3 }
    )

    if (barRef.current) observer.observe(barRef.current)
    return () => observer.disconnect()
  }, [animated, clampedValue])

  // Compteur progressif du label
  useEffect(() => {
    if (!visible) return

    let start = 0
    const duration = 900
    const step = 16
    const increment = (clampedValue / duration) * step

    const timer = setInterval(() => {
      start += increment
      if (start >= clampedValue) {
        setDisplayed(clampedValue)
        clearInterval(timer)
      } else {
        setDisplayed(Math.floor(start))
      }
    }, step)

    return () => clearInterval(timer)
  }, [visible, clampedValue])

  const fillStyle = {
    width: visible ? `${clampedValue}%` : '0%',
    '--progress-value': `${clampedValue}%`,
  }

  const fillClasses = [
    styles.fill,
    styles[color],
    striped ? styles.striped : '',
  ]
    .filter(Boolean)
    .join(' ')

  const trackClasses = [
    styles.track,
    styles[height],
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={styles.wrapper} ref={barRef}>
      {showLabel && (
        <div className={styles.labelRow}>
          {label && <span className={styles.labelText}>{label}</span>}
          <span className={styles.percentage}>
            {displayed}%
          </span>
        </div>
      )}

      <div
        className={trackClasses}
        role="progressbar"
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label || `${clampedValue}%`}
      >
        <div
          className={fillClasses}
          style={fillStyle}
        />
      </div>
    </div>
  )
}

export default ProgressBar
