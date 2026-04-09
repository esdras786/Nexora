import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Download, AlertCircle, CheckCircle, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip as RechartsTooltip, ResponsiveContainer 
} from 'recharts';

import DashboardLayout from '../../components/layout/DashboardLayout';
import KPICard from '../../components/shared/KPICard';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import styles from './DashboardAdmin.module.css';

const DashboardAdmin = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, queue, users, transactions
  const [data, setData] = useState({
     stats: {}, queue: [], users: [], transactions: []
  });
  const [isLoading, setIsLoading] = useState(true);

  // Fetch functions
  const fetchData = async () => {
     try {
       setIsLoading(true);
       const [sRes, qRes, uRes, tRes] = await Promise.all([
          api.get('/admin-panel/stats/').catch(() => ({ data: {} })),
          api.get('/admin-panel/projects/queue/').catch(() => ({ data: [] })),
          api.get('/admin-panel/users/').catch(() => ({ data: [] })),
          api.get('/admin-panel/transactions/').catch(() => ({ data: [] }))
       ]);
       
       setData({
         stats: sRes.data || { total_raised_platform: 2500000, active_projects: 45, total_users: 1250, today_transactions: 12, pending_validations: 5, monthly_revenue_commission: 15400 },
         queue: Array.isArray(qRes.data) && qRes.data.length ? qRes.data : [
           { id: '1', title: 'AgriTech Valley', owner_name: 'Moussa Diouf', sector: 'AGRICULTURE', target_amount: 50000, days_since_submission: 4 }
         ],
         users: Array.isArray(uRes.data) && uRes.data.length ? uRes.data : [
           { id: '1', email: 'jean@example.com', first_name: 'Jean', last_name: 'Dupont', role: 'investisseur', is_active: true }
         ],
         transactions: Array.isArray(tRes.data) && tRes.data.length ? tRes.data : [
           { id: '1', date: new Date(), investor: 'Jean D.', project: 'EcoSolar', amount: 500, type: 'INVESTMENT', status: 'SUCCESS' }
         ],
       });
     } catch (e) {
       console.error(e);
     } finally {
       setIsLoading(false);
     }
  };

  useEffect(() => {
     fetchData();
  }, []);

  const handleProjectAction = async (id, status) => {
     if(status === 'REJECTED') {
        const reason = prompt("Raison du refus :");
        if (!reason && reason !== "") return;
     }

     try {
        await api.patch(`/admin-panel/projects/${id}/status/`, { status });
        // remove from local queue
        setData(prev => ({ ...prev, queue: prev.queue.filter(p => p.id !== id) }));
        alert("Statut mis à jour avec succès.");
     } catch (e) {
        alert("Erreur lors de la mise à jour");
     }
  };

  const handleUserToggle = async (user) => {
     try {
        await api.patch(`/admin-panel/users/`, { id: user.id, is_active: !user.is_active });
        setData(prev => ({
           ...prev,
           users: prev.users.map(u => u.id === user.id ? { ...u, is_active: !u.is_active } : u)
        }));
     } catch (e) {
        alert("Erreur");
     }
  };

  // Mock Data pour les graphes
  const barData = [
     { name: 'Energie', success_rate: 85 },
     { name: 'Tech', success_rate: 65 },
     { name: 'Agri', success_rate: 90 },
     { name: 'Immobilier', success_rate: 40 },
  ];
  
  const lineData = [
     { month: 'Jan', users: 120 }, { month: 'Fev', users: 180 }, 
     { month: 'Mar', users: 250 }, { month: 'Avr', users: 400 },
     { month: 'Mai', users: 550 }, { month: 'Jun', users: 800 },
  ];

  if (isLoading) {
      return (
         <DashboardLayout title="Administration">
            <div className={styles.loader}>Chargement du panneau...</div>
         </DashboardLayout>
      )
  }

  const renderOverview = () => (
     <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className={styles.tabContent}>
        <div className={styles.kpiGrid}>
           <KPICard title="Total Levé" value={data.stats.total_raised_platform} format="currency" icon="💹" />
           <KPICard title="Projets Actifs" value={data.stats.active_projects} icon="🚀" />
           <KPICard title="Utilisateurs Inscrits" value={data.stats.total_users} icon="👤" />
           <KPICard title="Tx. du Jour" value={data.stats.today_transactions} icon="💳" />
           <KPICard title="CA Mensuel (5%)" value={data.stats.monthly_revenue_commission} format="currency" icon="💰" />
           <KPICard title="Validations en attente" value={data.stats.pending_validations} icon={<AlertCircle color="orange"/>} />
        </div>

        <div className={styles.chartsGrid}>
           <div className={styles.chartCard}>
              <h3 className={styles.chartTitle}>Taux de succès par secteur</h3>
              <ResponsiveContainer width="100%" height={250}>
                 <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-default)"/>
                    <XAxis dataKey="name" stroke="var(--text-muted)"/>
                    <YAxis stroke="var(--text-muted)"/>
                    <RechartsTooltip cursor={{fill: 'var(--bg-secondary)'}} contentStyle={{background:'var(--bg-card)', border:'1px solid var(--border-default)'}}/>
                    <Bar dataKey="success_rate" fill="var(--color-primary)" radius={[4,4,0,0]} />
                 </BarChart>
              </ResponsiveContainer>
           </div>
           
           <div className={styles.chartCard}>
              <h3 className={styles.chartTitle}>Croissance Inscriptions</h3>
              <ResponsiveContainer width="100%" height={250}>
                 <LineChart data={lineData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border-default)"/>
                    <XAxis dataKey="month" stroke="var(--text-muted)"/>
                    <YAxis stroke="var(--text-muted)"/>
                    <RechartsTooltip contentStyle={{background:'var(--bg-card)', border:'1px solid var(--border-default)'}}/>
                    <Line type="monotone" dataKey="users" stroke="var(--color-success)" strokeWidth={3} />
                 </LineChart>
              </ResponsiveContainer>
           </div>
        </div>
     </motion.div>
  );

  const renderQueue = () => (
     <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className={styles.tabContent}>
        <div className={styles.panelCard}>
           <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Projets en attente de validation</h3>
              <Badge type="status" value={`${data.queue.length} en attente`} customColor="rgba(239, 68, 68, 0.1)" />
           </div>
           
           <table className={styles.table}>
              <thead>
                 <tr>
                    <th>Projet</th><th>Porteur</th><th>Objectif</th><th>Soumis le</th><th>Actions</th>
                 </tr>
              </thead>
              <tbody>
                 {data.queue.map(p => (
                    <tr key={p.id}>
                       <td className={styles.boldText}>{p.title} <br/><span className={styles.subText}>{p.sector}</span></td>
                       <td>{p.owner_name}</td>
                       <td>{p.target_amount.toLocaleString()} €</td>
                       <td className={p.days_since_submission > 3 ? styles.textDanger : ''}>
                          Il y a {p.days_since_submission} jours
                       </td>
                       <td>
                          <div className={styles.actionRow}>
                             <button className={styles.btnApprove} onClick={() => handleProjectAction(p.id, 'APPROVED')}><CheckCircle size={16}/> Approuver</button>
                             <button className={styles.btnReview} onClick={() => handleProjectAction(p.id, 'UNDER_REVIEW')}>En révision</button>
                             <button className={styles.btnReject} onClick={() => handleProjectAction(p.id, 'REJECTED')}><XCircle size={16}/> Refuser</button>
                          </div>
                       </td>
                    </tr>
                 ))}
                 {data.queue.length === 0 && <tr><td colSpan="5" className={styles.emptyState}>Aucun projet en attente.</td></tr>}
              </tbody>
           </table>
        </div>
     </motion.div>
  );

  const renderUsers = () => (
     <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className={styles.tabContent}>
        <div className={styles.panelCard}>
           <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Gestion des Utilisateurs</h3>
           </div>
           <table className={styles.table}>
              <thead>
                 <tr>
                    <th>Utilisateur</th><th>Rôle</th><th>Statut</th><th>Actions</th>
                 </tr>
              </thead>
              <tbody>
                 {data.users.map(u => (
                    <tr key={u.id}>
                       <td>
                          <div className={styles.boldText}>{u.first_name} {u.last_name}</div>
                          <div className={styles.subText}>{u.email}</div>
                       </td>
                       <td><Badge type="sector" value={u.role.toUpperCase()} /></td>
                       <td>
                          {u.is_active ? <span className={styles.badgeSuccess}>Actif</span> : <span className={styles.badgeDanger}>Suspendu</span>}
                       </td>
                       <td>
                          <button 
                             className={u.is_active ? styles.btnDangerOutline : styles.btnSuccessOutline}
                             onClick={() => handleUserToggle(u)}
                          >
                             {u.is_active ? "Suspendre" : "Activer"}
                          </button>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
     </motion.div>
  );

  const renderTransactions = () => (
     <motion.div initial={{opacity: 0}} animate={{opacity: 1}} className={styles.tabContent}>
        <div className={styles.panelCard}>
           <div className={styles.panelHeader}>
              <h3 className={styles.panelTitle}>Surveillance Transactions</h3>
              <button className={styles.exportBtn}><Download size={16}/> CSV</button>
           </div>
           <table className={styles.table}>
              <thead>
                 <tr>
                    <th>Date</th><th>Investisseur</th><th>Projet</th><th>Montant</th><th>Type</th><th>Statut</th>
                 </tr>
              </thead>
              <tbody>
                 {data.transactions.map(t => (
                    <tr key={t.id}>
                       <td className={styles.subText}>{format(new Date(t.date), 'dd/MM/yyyy HH:mm')}</td>
                       <td className={styles.boldText}>{t.investor}</td>
                       <td>{t.project}</td>
                       <td className={styles.boldText}>{t.amount.toLocaleString()} €</td>
                       <td>{t.type}</td>
                       <td><Badge type="status" value={t.status} /></td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
     </motion.div>
  );

  return (
    <DashboardLayout title="Administration Supérieure">
      <div className={styles.tabsContainer}>
         <button className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.activeTab : ''}`} onClick={() => setActiveTab('overview')}>Overview</button>
         <button className={`${styles.tabBtn} ${activeTab === 'queue' ? styles.activeTab : ''}`} onClick={() => setActiveTab('queue')}>
            File d'attente {data.queue.length > 0 && <span className={styles.pill}>{data.queue.length}</span>}
         </button>
         <button className={`${styles.tabBtn} ${activeTab === 'users' ? styles.activeTab : ''}`} onClick={() => setActiveTab('users')}>Utilisateurs</button>
         <button className={`${styles.tabBtn} ${activeTab === 'transactions' ? styles.activeTab : ''}`} onClick={() => setActiveTab('transactions')}>Transactions</button>
      </div>

      <div className={styles.contentArea}>
         {activeTab === 'overview' && renderOverview()}
         {activeTab === 'queue' && renderQueue()}
         {activeTab === 'users' && renderUsers()}
         {activeTab === 'transactions' && renderTransactions()}
      </div>
    </DashboardLayout>
  );
};

export default DashboardAdmin;
