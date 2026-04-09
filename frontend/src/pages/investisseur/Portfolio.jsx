import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Download, ExternalLink, Filter } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useInvestisseurDashboard } from '../../hooks/useInvestisseurDashboard';
import styles from './DashboardInvestisseur.module.css'; // On réutilise les styles du dashboard

const Portfolio = () => {
  const { user } = useAuth();
  const { data, isLoading } = useInvestisseurDashboard();
  const [filter, setFilter] = useState('ALL');

  if (isLoading) {
    return (
      <DashboardLayout title="Mon Portefeuille">
        <div className={styles.loaderContainer}>Chargement de votre portefeuille détaillé...</div>
      </DashboardLayout>
    );
  }

  const { portfolio = [] } = data || {};

  const filteredPortfolio = portfolio.filter(p => {
     if (filter === 'ALL') return true;
     return p.status === filter;
  });

  const handleExportCSV = () => {
      if (!filteredPortfolio.length) return;
      const csvData = filteredPortfolio.map(p => ({
          'Projet': p.project.title,
          'Secteur': p.project.sector,
          'Montant Investi (€)': p.amount,
          'Palier': p.tier || '-',
          'Progression (%)': p.progress_percent,
          'Statut Actuel': p.status,
          'Date investissement': format(new Date(p.created_at), 'dd/MM/yyyy')
      }));

      const headers = Object.keys(csvData[0]).join(',');
      const rows = csvData.map(obj => Object.values(obj).join(',')).join('\n');
      const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "mon_portefeuille_nexora.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  return (
    <DashboardLayout title="Mon Portefeuille">
      <div className={styles.pageHeader}>
        <h2 className={styles.pageTitle}>Portefeuille d'investissements</h2>
        <p className={styles.pageSubtitle}>Tous vos engagements détaillés.</p>
      </div>

      <div className={styles.projectsSection}>
         <div className={styles.sectionHeader}>
            <div style={{display:'flex', gap: '12px'}}>
               <select 
                  style={{background: 'var(--bg-input)', border: '1px solid var(--border-default)', color: 'var(--text-primary)', padding: '8px 12px', borderRadius: '8px'}}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
               >
                  <option value="ALL">Tous les statuts</option>
                  <option value="APPROVED">En cours (Actifs)</option>
                  <option value="COMPLETED">Fonds levés (Terminés)</option>
                  <option value="EXPIRED">Expirés</option>
               </select>
            </div>
            
            <button className={styles.exportBtn} onClick={handleExportCSV}>
               <Download size={16} /> Exporter vue
            </button>
         </div>

         {filteredPortfolio.length > 0 ? (
            <div className={styles.tableResponsive}>
               <table className={styles.table}>
                  <thead>
                     <tr>
                        <th>Projet</th>
                        <th>Investissement</th>
                        <th>Progression financement</th>
                        <th>Statut Projet</th>
                        <th>Actions</th>
                     </tr>
                  </thead>
                  <tbody>
                     {filteredPortfolio.map((item) => (
                        <tr key={item.id}>
                           <td>
                              <div style={{display:'flex', alignItems: 'center', gap: '12px'}}>
                                 <div className={styles.sugCover} style={{backgroundImage: `url(${item.project.cover_image || ''})`, width: 40, height: 40, borderRadius: 8}}>
                                     {!item.project.cover_image && item.project.title.charAt(0)}
                                 </div>
                                 <div>
                                   <div className={styles.projName}>{item.project.title}</div>
                                   <div className={styles.projSector}>{item.project.sector}</div>
                                 </div>
                              </div>
                           </td>
                           <td>
                              <div className={styles.txAmount}>{item.amount.toLocaleString()} €</div>
                              <div style={{fontSize: '12px', color: 'var(--text-muted)'}}>{item.tier || 'Libre'}</div>
                           </td>
                           <td>
                               <div className={styles.projProgress}>
                                  <div className={styles.pgBar}>
                                     <div 
                                        className={styles.pgFill} 
                                        style={{width: `${Math.min(item.progress_percent, 100)}%`}}
                                     />
                                  </div>
                                  <span>{item.progress_percent}%</span>
                               </div>
                           </td>
                           <td><Badge type="status" value={item.status} /></td>
                           <td>
                               <Link to={`/projets/${item.project.slug}`} target="_blank" style={{color: 'var(--text-muted)'}} title="Voir la page du projet">
                                  <ExternalLink size={18} />
                               </Link>
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         ) : (
            <div className={styles.emptyState}>
              <p>Vous n'avez aucun investissement correspondant à ce filtre.</p>
              <Link to="/projets" className={styles.newActionBtn}>Explorer les projets</Link>
            </div>
         )}
      </div>

    </DashboardLayout>
  );
};

export default Portfolio;
