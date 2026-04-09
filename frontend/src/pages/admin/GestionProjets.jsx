import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';

import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import styles from './GestionProjets.module.css';

const GestionProjets = () => {
  const [queue, setQueue] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/admin-panel/projects/queue/');
        setQueue(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setError("Erreur lors de la récupération des projets en attente.");
        toast.error("Impossible de charger les projets en attente.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchQueue();
  }, []);

  const handleAction = async (id, status) => {
    let payload = { status };

    if (status === 'REJECTED') {
      const reason = window.prompt("Veuillez indiquer la raison du refus (obligatoire) :");
      if (!reason || !reason.trim()) {
        toast.warning("La raison du refus est obligatoire.");
        return;
      }
      payload.rejection_reason = reason;
    }

    try {
      await api.patch(`/admin-panel/projects/${id}/status/`, payload);
      setQueue((prev) => prev.filter((p) => p.id !== id));
      
      if (status === 'APPROVED') {
        toast.success("Le projet a été approuvé avec succès !");
      } else {
        toast.error("Le projet a été refusé.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la mise à jour du statut.");
    }
  };

  return (
    <DashboardLayout title="Gestion des Projets">
      <div className={styles.headerArea}>
        <h2 className={styles.title}>File de validation — Projets soumis</h2>
      </div>

      {isLoading ? (
        <div className={styles.loading}>Chargement des projets...</div>
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <motion.div 
          className={styles.card}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {queue.length > 0 ? (
            <div className={styles.tableResponsive}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Titre</th>
                    <th>Porteur</th>
                    <th>Secteur</th>
                    <th>Objectif</th>
                    <th>Soumis il y a</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((p) => {
                    // Safety check on created_at
                    const dateCreated = p.created_at ? new Date(p.created_at) : new Date();
                    const timeAgo = formatDistanceToNow(dateCreated, { addSuffix: false, locale: fr });
                    return (
                      <tr key={p.id}>
                        <td className={styles.boldText}>{p.title}</td>
                        <td>{p.owner_name}</td>
                        <td><Badge type="sector" value={p.sector} size="sm" /></td>
                        <td className={styles.amount}>
                          {Number(p.target_amount || 0).toLocaleString()} €
                        </td>
                        <td className={styles.mutedText}>{timeAgo}</td>
                        <td><Badge type="status" value={p.status || 'SUBMITTED'} size="sm" /></td>
                        <td>
                          <div className={styles.actions}>
                            <button
                              className={`${styles.btnAction} ${styles.btnApprove}`}
                              onClick={() => handleAction(p.id, 'APPROVED')}
                              title="Approuver"
                            >
                              <CheckCircle size={16} /> Approuver
                            </button>
                            <button
                              className={`${styles.btnAction} ${styles.btnReject}`}
                              onClick={() => handleAction(p.id, 'REJECTED')}
                              title="Refuser"
                            >
                              <XCircle size={16} /> Refuser
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.emptyState}>
              <p>Aucun projet en attente de validation.</p>
            </div>
          )}
        </motion.div>
      )}
    </DashboardLayout>
  );
};

export default GestionProjets;
