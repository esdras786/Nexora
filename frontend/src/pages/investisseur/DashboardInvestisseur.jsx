import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer 
} from 'recharts';
import { Download, ArrowUpRight, TrendingUp, Star, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import DashboardLayout from '../../components/layout/DashboardLayout';
import KPICard from '../../components/shared/KPICard';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useInvestisseurDashboard } from '../../hooks/useInvestisseurDashboard';
import styles from './DashboardInvestisseur.module.css';

const SECTOR_COLORS = {
  'ENERGIE': '#eab308', // jaune
  'AGRICULTURE': '#22c55e', // vert
  'TECH': '#3b82f6', // bleu
  'SANTE': '#ef4444', // rouge
  'EDUCATION': '#a855f7', // violet
  'IMMOBILIER': '#f97316', // orange
};

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className={styles.chartTooltip}>
        <p className={styles.tooltipLabel}>{data.sector}</p>
        <p className={styles.tooltipValue}>{data.amount.toLocaleString()} €</p>
        <p className={styles.tooltipSub}>{data.percentage}% du portefeuille</p>
      </div>
    );
  }
  return null;
};

const exportCSV = (data, filename) => {
   // Simple util pour transformer du JSON basique en CSV
   if (!data || !data.length) return;
   const headers = Object.keys(data[0]).join(',');
   const rows = data.map(obj => Object.values(obj).join(',')).join('\n');
   const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + rows;
   
   const encodedUri = encodeURI(csvContent);
   const link = document.createElement("a");
   link.setAttribute("href", encodedUri);
   link.setAttribute("download", filename);
   document.body.appendChild(link);
   link.click();
   document.body.removeChild(link);
};

const DashboardInvestisseur = () => {
  const { user } = useAuth();
  const { data, isLoading } = useInvestisseurDashboard();

  if (isLoading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className={styles.loaderContainer}>Chargement de votre portefeuille...</div>
      </DashboardLayout>
    );
  }

  const { kpis = {}, portfolio = [], diversification = [], transactions = [], suggested_projects = [] } = data || {};

  const handleExportTransactions = () => {
      exportCSV(transactions.map(t => ({
          Date: format(new Date(t.created_at), 'dd/MM/yyyy HH:mm'),
          Projet: t.project_name,
          Type: t.type,
          Statut: t.status,
          Montant: t.amount
      })), 'transactions_nexora.csv');
  };

  return (
    <DashboardLayout title="Tableau de bord">
      
      {/* HEADER SECTION */}
      <div className={styles.pageHeader}>
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
           <h2 className={styles.pageTitle}>Bienvenue, {user?.first_name} 👋</h2>
           <p className={styles.pageSubtitle}>Suivez l'évolution de vos investissements.</p>
        </motion.div>
      </div>

      {/* KPIS ROW */}
      <div className={styles.kpiGrid}>
         <KPICard 
           title="Total investi"
           value={kpis.total_invested || 0}
           format="currency"
           icon={<span style={{fontSize: '20px'}}>💰</span>}
           delay={0.1}
         />
         <KPICard 
           title="ROI Estimé"
           value={kpis.estimated_roi_percent || 0}
           format="percent"
           icon={<span style={{fontSize: '20px'}}>📈</span>}
           delta={kpis.estimated_roi_percent}
           delay={0.2}
         />
         <KPICard 
           title="Projets financés"
           value={kpis.portfolio_count || 0}
           icon={<span style={{fontSize: '20px'}}>🗂️</span>}
           delay={0.3}
         />
         <KPICard 
           title="Projets en favoris"
           value={kpis.watchlist_count || 0}
           icon={<Star size={20} color="var(--color-primary)" />}
           delay={0.4}
         />
      </div>

      {/* MIDDLE SECTION: Diversification & Suggestions */}
      <div className={styles.middleGrid}>
         
         <div className={styles.chartSection}>
            <div className={styles.sectionHeader}>
               <h3 className={styles.sectionTitle}>Diversification sectorielle</h3>
            </div>
            
            {diversification.length > 0 ? (
               <div className={styles.donutWrapper}>
                 <ResponsiveContainer width="100%" height={260}>
                   <PieChart>
                     <Pie
                       data={diversification}
                       cx="50%" cy="50%"
                       innerRadius={70}
                       outerRadius={100}
                       paddingAngle={5}
                       dataKey="amount"
                     >
                       {diversification.map((entry, index) => (
                         <Cell key={`cell-${index}`} fill={SECTOR_COLORS[entry.sector] || 'var(--color-primary)'} />
                       ))}
                     </Pie>
                     <RechartsTooltip content={<CustomTooltip />} />
                   </PieChart>
                 </ResponsiveContainer>
                 <div className={styles.donutLegend}>
                    {diversification.map((d, i) => (
                       <div key={i} className={styles.legendItem}>
                          <div className={styles.legendColor} style={{background: SECTOR_COLORS[d.sector] || 'var(--color-primary)'}}></div>
                          <div className={styles.legendLabel}>{d.sector}</div>
                          <div className={styles.legendValue}>{d.percentage}%</div>
                       </div>
                    ))}
                 </div>
               </div>
            ) : (
               <div className={styles.emptyState}>Aucun investissement actif.</div>
            )}
         </div>

         <div className={styles.suggestedSection}>
             <div className={styles.sectionHeader}>
               <h3 className={styles.sectionTitle}>Recommandés pour vous</h3>
               <Link to="/projets" className={styles.viewAllBtn}>Tout explorer</Link>
             </div>
             <div className={styles.suggestedList}>
                {suggested_projects.slice(0,3).map(proj => (
                   <div key={proj.id} className={styles.suggestedCard}>
                      <div className={styles.sugCover} style={{backgroundImage: `url(${proj.cover_image || ''})`}}>
                          {!proj.cover_image && proj.title.charAt(0)}
                      </div>
                      <div className={styles.sugInfo}>
                         <div className={styles.sugTitle}>{proj.title}</div>
                         <div className={styles.sugSector}>{proj.sector}</div>
                      </div>
                      <Link to={`/projets/${proj.slug}`} className={styles.sugAction}>
                         <ArrowUpRight size={20} />
                      </Link>
                   </div>
                ))}
                {suggested_projects.length === 0 && (
                   <div className={styles.emptyStateCompact}>Commencez par explorer les projets du catalogue.</div>
                )}
             </div>
         </div>

      </div>

      {/* ROW : TRANSACTIONS */}
      <div className={styles.projectsSection}>
         <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Historique des transactions</h3>
            <button className={styles.exportBtn} onClick={handleExportTransactions}>
               <Download size={16} /> Exporter CSV
            </button>
         </div>

         {transactions.length > 0 ? (
            <div className={styles.tableResponsive}>
               <table className={styles.table}>
                  <thead>
                     <tr>
                        <th>Date</th>
                        <th>Projet</th>
                        <th>Type</th>
                        <th>Montant</th>
                        <th>Statut</th>
                     </tr>
                  </thead>
                  <tbody>
                     {transactions.map((tx) => (
                        <tr key={tx.id}>
                           <td>{format(new Date(tx.created_at), 'dd/MM/yyyy', { locale: fr })}</td>
                           <td className={styles.projName}>{tx.project_name}</td>
                           <td>
                              <Badge 
                                type="status" 
                                value={tx.type} 
                                customColor={tx.type === 'INVESTMENT' ? 'rgba(26,110,250,0.1)' : 'rgba(16,185,129,0.1)'} 
                              />
                           </td>
                           <td className={styles.txAmount}>{tx.amount.toLocaleString()} €</td>
                           <td><Badge type="status" value={tx.status} /></td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         ) : (
            <div className={styles.emptyState}>
              <p>Aucune transaction enregistrée.</p>
              <Link to="/projets" className={styles.newActionBtn}>Faire mon premier investissement</Link>
            </div>
         )}
      </div>

    </DashboardLayout>
  );
};

export default DashboardInvestisseur;
