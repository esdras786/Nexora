import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Clock, Heart } from 'lucide-react';
import Badge from '../ui/Badge';
import ProgressBar from '../ui/ProgressBar';
import Button from '../ui/Button';
import styles from './ProjectCard.module.css';

const ProjectCard = ({ project, delay = 0, isFavorited = false, onToggleFavorite = null }) => {
  const {
    id,
    title,
    description_short,
    sector,
    cover_image,
    raised_amount = 0,
    target_amount = 0,
    investors_count = 0,
    days_remaining,
    progress_percentage,
  } = project;

  const percentage = progress_percentage != null
    ? Math.min(Math.round(progress_percentage), 100)
    : (target_amount > 0 ? Math.min(Math.round((raised_amount / target_amount) * 100), 100) : 0);

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5)" }}
    >
      <div className={styles.coverWrapper}>
        {cover_image ? (
          <img src={cover_image} alt={title} className={styles.coverImage} />
        ) : (
          <div className={styles.coverPlaceholder}>
            <span className={styles.placeholderText}>{title?.charAt(0)}</span>
          </div>
        )}
        <div className={styles.badgesWrapper}>
          <Badge type="sector" value={sector} />
        </div>
        {onToggleFavorite && (
          <button 
            className={`${styles.favoriteBtn} ${isFavorited ? styles.favorited : ''}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(id);
            }}
            aria-label={isFavorited ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            <Heart 
              size={20} 
              fill={isFavorited ? "currentColor" : "none"} 
            />
          </button>
        )}
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description_short}</p>

        <div className={styles.fundingSection}>
          <div className={styles.fundingHeader}>
            <span className={styles.raisedValue}>{Number(raised_amount).toLocaleString()} €</span>
            <span className={styles.targetValue}>sur {Number(target_amount).toLocaleString()} €</span>
          </div>
          <ProgressBar progress={percentage} color={percentage >= 100 ? 'success' : 'primary'} />
          <div className={styles.percentage}>{percentage}% financé</div>
        </div>

        <div className={styles.statsGrid}>
          <div className={styles.stat}>
            <Users size={16} />
            <span>{investors_count} investisseurs</span>
          </div>
          <div className={styles.stat}>
            <Clock size={16} />
            <span>{days_remaining != null ? `${days_remaining} jours restants` : 'Durée non définie'}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Button as={Link} to={`/projets/${id}`} fullWidth variant={percentage >= 100 ? 'outline' : 'primary'}>
            Voir le projet
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProjectCard;