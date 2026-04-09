import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer 
} from 'recharts';
import { PlusCircle, ExternalLink, Edit3, MessageCircle, Bell } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import DashboardLayout from '../../components/layout/DashboardLayout';
import KPICard from '../../components/shared/KPICard';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { usePorteurDashboard } from '../../hooks/usePorteurDashboard';
import styles from './DashboardPorteur.module.css';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.chartTooltip}>
        <p className={styles.tooltipLabel}>{label}</p>
        <p className={styles.tooltipValue}>{payload[0].value.toLocaleString()} €</p>
      </div>
    );
  }
  return null;
};

const DashboardPorteur = () => {
  const { user } = useAuth();
  const { data, isLoading } = usePorteurDashboard();
  const [chartRange, setChartRange] = useState('30j'); // '7j', '30j', '3m'

  const currentDate = format(new Date(), 'EEEE d MMMM yyyy', { locale: fr });

  if (isLoading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className={styles.loaderContainer}>Chargement de votre tableau de bord...</div>
      </DashboardLayout>
    );
  }

  const { kpis = {}, projects = [], chart_data = [], recent_notifications = [] } = data || {};

  return (
    <DashboardLayout title="Dashboard">
      
      {/* HEADER SECTION */}
      <div className={styles.pageHeader}>
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
           <h2 className={styles.pageTitle}>Bonjour, {user?.first_name} 👋</h2>
           <p className={styles.pageSubtitle}>Voici l'état de vos campagnes aujourd'hui.</p>
        </motion.div>
        <div className={styles.dateLabel}>
           {currentDate.charAt(0).toUpperCase() + currentDate.slice(1)}
        </div>
      </div>

      {/* KPIS ROW */}
      <div className={styles.kpiGrid}>
         <KPICard 
           title="Fonds collectés"
           value={kpis.total_raised || 0}
           format="currency"
           delta={kpis.total_raised_delta_percent}
           icon={<span style={{fontSize: '20px'}}>💰</span>}
           delay={0.1}
         />
         <KPICard 
           title="Progression moyenne"
           value={kpis.avg_progress_percent || 0}
           format="percent"
           progress={kpis.avg_progress_percent || 0}
           icon={<span style={{fontSize: '20px'}}>🎯</span>}
           delay={0.2}
         />
         <KPICard 
           title="Investisseurs"
           value={kpis.total_investors || 0}
           delta={kpis.total_investors_delta} // en absolu pseudo
           icon={<span style={{fontSize: '20px'}}>👥</span>}
           delay={0.3}
         />
         <KPICard 
           title="Campagnes actives"
           value={kpis.active_projects_count || 0}
           icon={<span style={{fontSize: '20px'}}>🏗️</span>}
           delay={0.4}
         />
      </div>

      {/* CHARTS SECTIONS */}
      <div className={styles.chartSection}>
         <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Évolution des levées de fonds</h3>
            <div className={styles.chartTabs}>
               {['7j', '30j', '3m'].map(range => (
                 <button 
                   key={range}
                   className={`${styles.tabBtn} ${chartRange === range ? styles.tabActive : ''}`}
                   onClick={() => setChartRange(range)}
                 >
                   {range}
                 </button>
               ))}
            </div>
         </div>
         
         <motion.div 
            className={styles.chartWrapper}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
         >
           <ResponsiveContainer width="100%" height={280}>
             <AreaChart data={chart_data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
               <defs>
                 <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                   <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4}/>
                   <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                 </linearGradient>
               </defs>
               <XAxis 
                 dataKey="date" 
                 axisLine={false} 
                 tickLine={false} 
                 tick={{fill: 'var(--text-muted)', fontSize: 12}} 
                 dy={10}
               />
               <YAxis 
                 axisLine={false} 
                 tickLine={false} 
                 tick={{fill: 'var(--text-muted)', fontSize: 12}}
                 tickFormatter={(val) => `${val/1000}k€`}
               />
               <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-default)" />
               <RechartsTooltip content={<CustomTooltip />} />
               <Area 
                 type="monotone" 
                 dataKey="amount" 
                 stroke="var(--color-primary)" 
                 strokeWidth={3}
                 fillOpacity={1} 
                 fill="url(#colorAmount)" 
                 animationDuration={1500}
               />
             </AreaChart>
           </ResponsiveContainer>
         </motion.div>
      </div>

      {/* ROW : MES PROJETS & NOTIFICATIONS */}
      <div className={styles.bottomGrid}>
         
         <div className={styles.projectsSection}>
            <div className={styles.sectionHeader}>
               <h3 className={styles.sectionTitle}>Mes campagnes</h3>
               <Link to="/creer-projet" className={styles.newActionBtn}>
                  <PlusCircle size={16} /> Nouveau projet
               </Link>
            </div>

            {projects.length > 0 ? (
               <div className={styles.tableResponsive}>
                  <table className={styles.table}>
                     <thead>
                        <tr>
                           <th>Projet</th>
                           <th>Progression</th>
                           <th>Statut</th>
                           <th>Investisseurs</th>
                           <th>Actions</th>
                        </tr>
                     </thead>
                     <tbody>
                        {projects.map((proj) => (
                           <tr key={proj.id}>
                              <td>
                                 <div className={styles.projName}>{proj.title}</div>
                                 <div className={styles.projSector}>{proj.sector}</div>
                              </td>
                              <td>
                                 <div className={styles.projProgress}>
                                    <div className={styles.pgBar}>
                                       <div 
                                          className={styles.pgFill} 
                                          style={{width: `${Math.min(proj.progress_percentage || 0, 100)}%`}}
                                       />
                                    </div>
                                    <span>{proj.progress_percentage}%</span>
                                 </div>
                              </td>
                              <td><Badge type="status" value={proj.status} /></td>
                              <td>{proj.investors_count || 0}</td>
                              <td>
                                 <div className={styles.tableActions}>
                                    <Link to={`/projets/${proj.slug || proj.id}`} target="_blank" title="Voir">
                                       <ExternalLink size={16} />
                                    </Link>
                                    <Link to={`/mes-projets/${proj.id}/edit`} title="Modifier">
                                       <Edit3 size={16} />
                                    </Link>
                                    <Link to={`/mes-projets/${proj.id}/updates`} title="Mises à jour">
                                       <MessageCircle size={16} />
                                    </Link>
                                 </div>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            ) : (
               <div className={styles.emptyState}>
                 <div className={styles.emptyIcon}>📂</div>
                 <p>Vous n'avez pas encore de projet actif.</p>
                 <Link to="/creer-projet" className={styles.newActionBtn}>Créer mon premier projet</Link>
               </div>
            )}
         </div>

         <div className={styles.notifsSection}>
             <div className={styles.sectionHeader}>
               <h3 className={styles.sectionTitle}>Notifications</h3>
             </div>
             
             <div className={styles.notifList}>
                {recent_notifications.length > 0 ? (
                   recent_notifications.map((notif) => (
                      <div key={notif.id} className={styles.notifItem}>
                         <div className={styles.notifIcon}><Bell size={16}/></div>
                         <div className={styles.notifContent}>
                            <div className={styles.notifTitle}>{notif.title}</div>
                            <div className={styles.notifMsg}>{notif.message}</div>
                            <div className={styles.notifTime}>
                               {format(new Date(notif.created_at), 'dd/MM/yyyy HH:mm', { locale: fr })}
                            </div>
                         </div>
                      </div>
                   ))
                ) : (
                   <p className={styles.noNotifs}>Aucune notification récente.</p>
                )}
             </div>
         </div>

      </div>

    </DashboardLayout>
  );
};

export default DashboardPorteur;
