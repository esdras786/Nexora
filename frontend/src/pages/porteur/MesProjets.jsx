import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PlusCircle, Eye, Megaphone, X, AlertCircle, FolderOpen } from 'lucide-react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import ProgressBar from '../../components/ui/ProgressBar';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import styles from './MesProjets.module.css';

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const formatCurrency = (val) =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(val || 0);

const calcProgress = (raised, target) => {
  if (!target || target === 0) return 0;
  return Math.min(Math.round((raised / target) * 100), 100);
};

const daysLeft = (endDate) => {
  if (!endDate) return null;
  const diff = Math.ceil((new Date(endDate) - new Date()) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

// ─── COMPOSANT CARD ───────────────────────────────────────────────────────────

const ProjectCard = ({ project, index, onUpdate }) => {
  const progress = calcProgress(project.raised_amount, project.target_amount);
  const remaining = daysLeft(project.end_date);
  const projectId = project.slug || project.id;

  return (
    <motion.div
      className={styles.card}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      {/* Cover */}
      <div
        className={styles.cardCover}
        style={
          project.cover_image
            ? { backgroundImage: `url(${project.cover_image})` }
            : undefined
        }
      >
        {!project.cover_image && (
          <div className={styles.coverPlaceholder}>
            <span>{project.title?.charAt(0) || 'N'}</span>
          </div>
        )}
        <div className={styles.statusOverlay}>
          <Badge type="status" value={project.status} size="sm" />
        </div>
      </div>

      {/* Body */}
      <div className={styles.cardBody}>
        <div className={styles.cardMeta}>
          <Badge type="sector" value={project.sector} size="sm" />
          {remaining !== null && (
            <span className={styles.daysLeft}>
              {remaining > 0 ? `${remaining}j restants` : 'Terminé'}
            </span>
          )}
        </div>

        <h3 className={styles.cardTitle}>{project.title}</h3>

        <div className={styles.progressBlock}>
          <ProgressBar
            value={progress}
            color={progress >= 100 ? 'secondary' : 'primary'}
            height="thin"
            showLabel
            animated
          />
          <div className={styles.progressAmounts}>
            <span className={styles.raised}>{formatCurrency(project.raised_amount)}</span>
            <span className={styles.target}>/ {formatCurrency(project.target_amount)}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className={styles.cardFooter}>
        <Link
          to={`/projets/${projectId}`}
          className={styles.actionBtn}
          id={`voir-projet-${project.id}`}
        >
          <Eye size={16} />
          Voir
        </Link>
        <button
          className={`${styles.actionBtn} ${styles.updateBtn}`}
          onClick={() => onUpdate(project.id)}
          id={`update-projet-${project.id}`}
        >
          <Megaphone size={16} />
          Publier une update
        </button>
      </div>
    </motion.div>
  );
};

// ─── MODAL MISE À JOUR ────────────────────────────────────────────────────────

const UpdateModal = ({ projectId, onClose }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      toast.error('Veuillez remplir tous les champs.');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post(`/projects/${projectId}/updates/`, { title, content });
      toast.success('Mise à jour publiée avec succès !');
      onClose();
    } catch {
      toast.error('Erreur lors de la publication. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose} id="modal-backdrop-update">
      <motion.div
        className={styles.modalCard}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 20 }}
        transition={{ duration: 0.25 }}
        id="modal-publish-update"
      >
        <div className={styles.modalHeader}>
          <h3 className={styles.modalTitle}>Publier une mise à jour</h3>
          <button className={styles.modalClose} onClick={onClose} aria-label="Fermer">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formGroup}>
            <label htmlFor="update-title" className={styles.label}>Titre *</label>
            <input
              id="update-title"
              type="text"
              className={styles.input}
              placeholder="Ex: Milestone atteint — 50% financés !"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="update-content" className={styles.label}>Contenu *</label>
            <textarea
              id="update-content"
              className={styles.textarea}
              placeholder="Partagez vos avancées, votre roadmap, ou toute information clé pour vos investisseurs..."
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className={styles.modalActions}>
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Publication...' : 'Publier'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ─── PAGE PRINCIPALE ──────────────────────────────────────────────────────────

const MesProjets = () => {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalProjectId, setModalProjectId] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await api.get('/projects/?owner=me');
        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.results ?? [];
        setProjects(data);
      } catch (err) {
        setError('Impossible de charger vos projets. Veuillez réessayer.');
        console.error('MesProjets fetch error:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, []);

  const openModal = (projectId) => setModalProjectId(projectId);
  const closeModal = () => setModalProjectId(null);

  return (
    <DashboardLayout title="Mes Projets">

      {/* ── HEADER BAR ── */}
      <div className={styles.pageHeader}>
        <div>
          <h2 className={styles.pageTitle}>Mes Projets</h2>
          <p className={styles.pageSubtitle}>
            Gérez et suivez l'avancement de vos campagnes de financement.
          </p>
        </div>
        <Button
          as={Link}
          to="/creer-projet"
          leftIcon={<PlusCircle size={18} />}
          id="btn-creer-projet"
        >
          Créer un nouveau projet
        </Button>
      </div>

      {/* ── ÉTAT LOADING ── */}
      {isLoading && (
        <div className={styles.loadingGrid}>
          {[1, 2, 3].map((i) => (
            <div key={i} className={styles.skeletonCard}>
              <div className={styles.skeletonCover} />
              <div className={styles.skeletonBody}>
                <div className={styles.skeletonLine} style={{ width: '60%' }} />
                <div className={styles.skeletonLine} style={{ width: '90%' }} />
                <div className={styles.skeletonLine} style={{ width: '40%' }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── ÉTAT ERREUR ── */}
      {!isLoading && error && (
        <div className={styles.errorState}>
          <AlertCircle size={32} />
          <p>{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Réessayer
          </Button>
        </div>
      )}

      {/* ── ÉTAT VIDE ── */}
      {!isLoading && !error && projects.length === 0 && (
        <motion.div
          className={styles.emptyState}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className={styles.emptyIcon}>
            <FolderOpen size={48} />
          </div>
          <h3 className={styles.emptyTitle}>Vous n'avez pas encore de projet</h3>
          <p className={styles.emptyDesc}>
            Vous n'avez pas encore de projet. Commencez dès maintenant !
          </p>
          <Button as={Link} to="/creer-projet" leftIcon={<PlusCircle size={18} />}>
            Créer mon premier projet
          </Button>
        </motion.div>
      )}

      {/* ── GRILLE DE PROJETS ── */}
      {!isLoading && !error && projects.length > 0 && (
        <div className={styles.projectsGrid}>
          {projects.map((project, index) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={index}
              onUpdate={openModal}
            />
          ))}
        </div>
      )}

      {/* ── MODAL MISE À JOUR ── */}
      <AnimatePresence>
        {modalProjectId && (
          <UpdateModal projectId={modalProjectId} onClose={closeModal} />
        )}
      </AnimatePresence>

    </DashboardLayout>
  );
};

export default MesProjets;
