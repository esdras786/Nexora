import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import styles from './GestionTransactions.module.css';

const GestionTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [filterStatus, setFilterStatus] = useState('TOUS');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/admin-panel/transactions/');
        const dataList = Array.isArray(res.data) ? res.data : (res.data?.results || []);
        setTransactions(dataList);
        setFilteredTransactions(dataList);
      } catch (err) {
        console.error(err);
        setError("Erreur lors de la récupération des transactions.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  useEffect(() => {
    if (filterStatus === 'TOUS') {
      setFilteredTransactions(transactions);
    } else {
      setFilteredTransactions(transactions.filter(t => (t.status || '').toUpperCase() === filterStatus));
    }
  }, [filterStatus, transactions]);

  // Même logique que dans DashboardInvestisseur exportCSV
  const handleExportCSV = () => {
    if (!transactions || !transactions.length) return;
    
    // Format des données pour l'export
    const exportData = filteredTransactions.map(t => ({
      'Date': format(new Date(t.created_at || t.date || new Date()), 'dd/MM/yyyy HH:mm'),
      'Investisseur': t.investor || (t.user ? `${t.user.first_name} ${t.user.last_name}` : 'N/A'),
      'Projet': t.project_name || t.project || 'N/A',
      'Montant': t.amount,
      'Type': t.type || 'N/A',
      'Statut': t.status || 'N/A',
      'Ref_Stripe': t.stripe_payment_id || t.reference || 'N/A'
    }));

    const headers = Object.keys(exportData[0]).join(',');
    const rows = exportData.map(obj => 
       Object.values(obj).map(v => `"${v}"`).join(',')
    ).join('\n');
    
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(headers + "\n" + rows);
    
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", "transactions_admin_nexora.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getTypesColor = (type) => {
    const t = (type || '').toUpperCase();
    if (t === 'INVESTMENT') return styles.typeInvestment;
    if (t === 'REFUND') return styles.typeRefund;
    if (t === 'COMMISSION') return styles.typeCommission;
    if (t === 'PAYOUT') return styles.typePayout;
    return '';
  };

  return (
    <DashboardLayout title="Gestion des Transactions">
      <div className={styles.headerArea}>
        <div className={styles.filtersWrapper}>
          {['TOUS', 'SUCCESS', 'PENDING', 'FAILED'].map(status => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`${styles.filterPill} ${filterStatus === status ? styles.active : ''}`}
            >
              {status}
            </button>
          ))}
        </div>
        
        <button className={styles.exportBtn} onClick={handleExportCSV}>
          <Download size={16} /> Exporter CSV
        </button>
      </div>

      {isLoading ? (
        <div className={styles.loading}>Chargement des transactions...</div>
      ) : error ? (
        <div className={styles.error}>{error}</div>
      ) : (
        <motion.div 
          className={styles.card}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div className={styles.tableResponsive}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Investisseur</th>
                  <th>Projet</th>
                  <th>Montant</th>
                  <th>Type</th>
                  <th>Statut</th>
                  <th>Réf. Stripe</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((t, idx) => {
                    const dateCreated = t.created_at || t.date ? new Date(t.created_at || t.date) : new Date();
                    return (
                      <tr key={t.id || idx}>
                        <td className={styles.mutedText}>
                          {format(dateCreated, 'dd/MM/yyyy HH:mm', { locale: fr })}
                        </td>
                        <td className={styles.boldText}>
                          {t.investor || (t.user ? `${t.user.first_name} ${t.user.last_name}` : 'N/A')}
                        </td>
                        <td>{t.project_name || t.project || 'N/A'}</td>
                        <td className={styles.amount}>
                          {Number(t.amount || 0).toLocaleString()} €
                        </td>
                        <td>
                          <Badge type="custom" customLabel={t.type || 'INCONNU'} customColor={getTypesColor(t.type)} size="sm" />
                        </td>
                        <td>
                          <Badge type="status" value={t.status || 'PENDING'} size="sm" />
                        </td>
                        <td className={styles.mutedText} style={{ fontFamily: 'monospace', fontSize: '12px' }}>
                          {t.stripe_payment_id ? t.stripe_payment_id.split('_').pop() : (t.reference || 'N/A')}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                   <tr>
                     <td colSpan="7" className={styles.emptyState}>Aucune transaction trouvée.</td>
                   </tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </DashboardLayout>
  );
};

export default GestionTransactions;
