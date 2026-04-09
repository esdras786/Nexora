import styles from './Badge.module.css'

/* ── Mappage Secteur → Style ──────────────────────────── */
const SECTOR_CONFIG = {
  Fintech:    { label: 'Fintech',    colorClass: styles.fintech    },
  GreenTech:  { label: 'GreenTech',  colorClass: styles.greentech  },
  'IA&Tech':  { label: 'IA & Tech',  colorClass: styles.iatech     },
  AgriTech:   { label: 'AgriTech',   colorClass: styles.agritech   },
  Santé:      { label: 'Santé',      colorClass: styles.health     },
  Éducation:  { label: 'Éducation',  colorClass: styles.education  },
  Énergie:    { label: 'Énergie',    colorClass: styles.energy     },
  Immobilier: { label: 'Immobilier', colorClass: styles.immobilier },
}

/* ── Mappage Statut → Style ───────────────────────────── */
const STATUS_CONFIG = {
  DRAFT:        { label: 'Brouillon',     colorClass: styles.draft        },
  SUBMITTED:    { label: 'Soumis',        colorClass: styles.submitted    },
  UNDER_REVIEW: { label: 'En révision',   colorClass: styles.underReview  },
  APPROVED:     { label: 'Approuvé',      colorClass: styles.approved     },
  REJECTED:     { label: 'Refusé',        colorClass: styles.rejected     },
  COMPLETED:    { label: 'Complété',      colorClass: styles.completed    },
  EXPIRED:      { label: 'Expiré',        colorClass: styles.expired      },
  ACTIVE:       { label: 'Actif',         colorClass: styles.active       },
  PENDING:      { label: 'En attente',    colorClass: styles.pending      },
  SUSPENDED:    { label: 'Suspendu',      colorClass: styles.suspended    },
}

/**
 * Badge Component — secteurs et statuts de projets
 *
 * @param {'sector'|'status'|'custom'} type
 * @param {string} value  - clé du secteur ou statut (ex: 'Fintech', 'APPROVED')
 * @param {'sm'|'md'} size
 * @param {ReactNode} icon - icône optionnelle
 * @param {string} customLabel - label pour le mode custom
 * @param {string} customColor - classe CSS custom
 */
const Badge = ({
  type = 'status',
  value,
  size = 'md',
  icon,
  customLabel,
  customColor,
  className = '',
}) => {
  let colorClass = ''
  let label = value

  if (type === 'sector') {
    const config = SECTOR_CONFIG[value]
    colorClass = config?.colorClass ?? styles.draft
    label      = config?.label      ?? value
  } else if (type === 'status') {
    const config = STATUS_CONFIG[value]
    colorClass = config?.colorClass ?? styles.draft
    label      = config?.label      ?? value
  } else {
    colorClass = customColor ?? styles.draft
    label      = customLabel ?? value
  }

  return (
    <span
      className={[
        styles.badge,
        colorClass,
        styles[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
      {label}
    </span>
  )
}

export default Badge
