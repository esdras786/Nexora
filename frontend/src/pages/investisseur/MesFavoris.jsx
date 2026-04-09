import { useState, useEffect } from 'react';
import { LayoutGrid } from 'lucide-react';
import { toast } from 'react-toastify';
import DashboardLayout from '../../components/layout/DashboardLayout';
import ProjectCard from '../../components/shared/ProjectCard';
import api from '../../services/api';
import styles from './MesFavoris.module.css';

const MesFavoris = () => {
  const [favorites, setFavorites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const res = await api.get('/projects/favorites/');
      setFavorites(res.data);
    } catch (error) {
      console.error("Erreur chargement favoris", error);
      toast.error("Impossible de charger vos favoris.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = async (projectId) => {
    try {
      const res = await api.post(`/projects/${projectId}/favorite/`);
      const { favorited } = res.data;
      
      if (!favorited) {
        setFavorites(prev => prev.filter(p => p.id !== projectId));
        toast.info("Projet retiré des favoris");
      } else {
        fetchFavorites();
      }
    } catch (error) {
      toast.error("Erreur lors de la modification des favoris");
    }
  };

  return (
    <DashboardLayout title="Mes Favoris">
      <div className={styles.container}>
        {isLoading ? (
          <div className={styles.loading}>Chargement...</div>
        ) : favorites.length > 0 ? (
          <div className={styles.projectsGrid}>
            {favorites.map((project, index) => (
              <ProjectCard 
                key={project.id} 
                project={project} 
                delay={index * 0.05} 
                isFavorited={true}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        ) : (
           <div className={styles.emptyState}>
            <LayoutGrid size={64} className={styles.emptyIcon} />
            <h3>Vous n'avez pas encore de projets favoris.</h3>
            <p>Explorez le catalogue pour ajouter des projets à vos favoris.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default MesFavoris;
