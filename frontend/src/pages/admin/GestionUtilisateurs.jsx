import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { toast } from 'react-toastify';

import DashboardLayout from '../../components/layout/DashboardLayout';
import Badge from '../../components/ui/Badge';
import api from '../../services/api';
import styles from './GestionUtilisateurs.module.css';

const GestionUtilisateurs = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setIsLoading(true);
        const res = await api.get('/admin-panel/users/');
        const dataList = Array.isArray(res.data) ? res.data : (res.data?.results || []);
        setUsers(dataList);
        setFilteredUsers(dataList);
      } catch (err) {
        console.error(err);
        setError("Erreur lors de la récupération des utilisateurs.");
        toast.error("Impossible de charger les utilisateurs.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredUsers(users);
      return;
    }
    const term = searchTerm.toLowerCase();
    const filtered = users.filter((u) => {
      const email = (u.email || '').toLowerCase();
      const fn = (u.first_name || '').toLowerCase();
      const ln = (u.last_name || '').toLowerCase();
      return email.includes(term) || fn.includes(term) || ln.includes(term);
    });
    setFilteredUsers(filtered);
  }, [searchTerm, users]);

  const handleToggleStatus = async (user) => {
    if (user.role === 'admin') {
      toast.error("Impossible de suspendre un compte administrateur.");
      return;
    }

    try {
      await api.patch('/admin-panel/users/', { id: user.id, is_active: !user.is_active });
      
      const updatedUsers = users.map(u => 
        u.id === user.id ? { ...u, is_active: !user.is_active } : u
      );
      setUsers(updatedUsers);
      
      if (!user.is_active) {
        toast.success(`Le compte de ${user.first_name} a été activé.`);
      } else {
        toast.warning(`Le compte de ${user.first_name} a été suspendu.`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la mise à jour du statut.");
    }
  };

  const getRoleColor = (role) => {
    if (role === 'porteur') return styles.rolePorteur;
    if (role === 'investisseur') return styles.roleInvestisseur;
    if (role === 'admin') return styles.roleAdmin;
    return '';
  };

  return (
    <DashboardLayout title="Gestion des Utilisateurs">
      <div className={styles.headerArea}>
        <div>
          <h2 className={styles.title}>{filteredUsers.length} utilisateurs au total</h2>
        </div>
        
        <div className={styles.searchBox}>
          <Search className={styles.searchIcon} size={18} />
          <input 
            type="text" 
            placeholder="Rechercher par nom, prénom ou email..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>
      </div>

      {isLoading ? (
        <div className={styles.loading}>Chargement des utilisateurs...</div>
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
                  <th>Avatar</th>
                  <th>Nom Complet</th>
                  <th>Email</th>
                  <th>Rôle</th>
                  <th>Statut</th>
                  <th>KYC</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((u) => {
                    const initials = `${(u.first_name || 'U')[0]}${(u.last_name || '')[0] || ''}`.toUpperCase();
                    return (
                      <tr key={u.id}>
                        <td>
                           <div className={styles.avatar}>{initials}</div>
                        </td>
                        <td className={styles.boldText}>
                          {u.first_name} {u.last_name}
                        </td>
                        <td className={styles.mutedText}>{u.email}</td>
                        <td>
                          <Badge type="custom" customLabel={u.role || 'Aucun'} customColor={getRoleColor(u.role)} size="sm" />
                        </td>
                        <td>
                           {u.is_active ? (
                              <Badge type="status" value="ACTIVE" size="sm" />
                           ) : (
                              <Badge type="status" value="SUSPENDED" size="sm" />
                           )}
                        </td>
                        <td>
                           <Badge type="status" value={u.kyc_status || 'PENDING'} size="sm" />
                        </td>
                        <td>
                          <button
                            className={`${styles.btnToggle} ${u.is_active ? styles.btnSuspend : styles.btnActive}`}
                            onClick={() => handleToggleStatus(u)}
                            disabled={u.role === 'admin'}
                            title={u.role === 'admin' ? "Les admins ne peuvent pas être suspendus" : ""}
                          >
                            {u.is_active ? 'Suspendre' : 'Activer'}
                          </button>
                        </td>
                      </tr>
                    )
                  })
                ) : (
                   <tr>
                     <td colSpan="7" className={styles.emptyState}>Aucun utilisateur trouvé.</td>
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

export default GestionUtilisateurs;
