import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, X, Search, Grid as GridIcon, List as ListIcon, LayoutGrid } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import ProjectCard from '../../components/shared/ProjectCard';
import Input from '../../components/ui/Input';
import { useProjects } from '../../hooks/useProjects';
import { SECTORS } from '../../services/projects.service';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { toast } from 'react-toastify';
import styles from './Catalogue.module.css';

// --- COMPOSANT SKELETON ---
const ProjectCardSkeleton = () => (
  <div className={styles.skeletonCard}>
    <div className={styles.skeletonCover}></div>
    <div className={styles.skeletonContent}>
       <div className={styles.skeletonTitle}></div>
       <div className={styles.skeletonDesc1}></div>
       <div className={styles.skeletonDesc2}></div>
       <div className={styles.skeletonBar}></div>
    </div>
  </div>
);

const Catalogue = () => {
  const { data, isLoading, filters, page, updateFilters, setPage } = useProjects();
  const { user } = useAuth();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  useEffect(() => {
    if (user?.role === 'investisseur') {
      const fetchFavorites = async () => {
        try {
          const res = await api.get('/projects/favorites/');
          const ids = new Set(res.data.map(p => p.id));
          setFavoriteIds(ids);
        } catch (error) {
          console.error("Erreur chargement favoris", error);
        }
      };
      fetchFavorites();
    }
  }, [user]);

  const handleToggleFavorite = async (projectId) => {
    try {
      const res = await api.post(`/projects/${projectId}/favorite/`);
      const { favorited } = res.data;
      
      setFavoriteIds(prev => {
        const newSet = new Set(prev);
        if (favorited) {
          newSet.add(projectId);
          toast.success("Projet ajouté aux favoris");
        } else {
          newSet.delete(projectId);
          toast.info("Projet retiré des favoris");
        }
        return newSet;
      });
    } catch (error) {
      toast.error("Erreur lors de l'ajout aux favoris");
    }
  };

  const toggleMobileFilters = () => setMobileFiltersOpen(!mobileFiltersOpen);

  const handleSectorChange = (sectorValue) => {
    const currentSectors = filters.sector || [];
    let newSectors;
    if (currentSectors.includes(sectorValue)) {
      newSectors = currentSectors.filter(s => s !== sectorValue);
    } else {
      newSectors = [...currentSectors, sectorValue];
    }
    updateFilters({ sector: newSectors });
  };

  const handleSearch = (e) => {
    updateFilters({ search: e.target.value });
  };

  const handleSort = (e) => {
    updateFilters({ ordering: e.target.value });
  };

  const totalPages = Math.ceil((data.count || 0) / 20); // Supposons PAGE_SIZE = 20

  return (
    <div className={styles.wrapper}>
      <Navbar />

      <div className={`container ${styles.layout}`}>
        
        {/* --- MOBILE TOGGLE --- */}
        <div className={styles.mobileFilterToggle}>
          <button onClick={toggleMobileFilters} className={styles.filterBtn}>
            <Filter size={18} /> Filtrer les projets
          </button>
        </div>

        {/* --- SIDEBAR FILTRES --- */}
        <AnimatePresence>
          {(mobileFiltersOpen || window.innerWidth >= 1024) && (
            <motion.aside 
              className={`${styles.sidebar} ${mobileFiltersOpen ? styles.mobileOpen : ''}`}
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.3 }}
            >
              <div className={styles.sidebarHeader}>
                <h2 className={styles.sidebarTitle}>Filtres</h2>
                {mobileFiltersOpen && (
                  <button className={styles.closeBtn} onClick={toggleMobileFilters}>
                    <X size={24} />
                  </button>
                )}
              </div>

              <div className={styles.filterSection}>
                <h3 className={styles.filterTitle}>Secteurs</h3>
                <div className={styles.checkboxGroup}>
                  {SECTORS.map((sector) => (
                    <label key={sector.value} className={styles.checkboxLabel}>
                      <input 
                        type="checkbox" 
                        checked={(filters.sector || []).includes(sector.value)}
                        onChange={() => handleSectorChange(sector.value)}
                        className={styles.checkbox}
                      />
                      <span>{sector.emoji} {sector.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.filterSection}>
                <h3 className={styles.filterTitle}>Progression</h3>
                <div className={styles.radioGroup}>
                  {['Tous', '0-25%', '25-75%', '>75%'].map((prog) => (
                    <label key={prog} className={styles.radioLabel}>
                      <input type="radio" name="progress" className={styles.radio} />
                      <span>{prog}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className={styles.filterSection}>
                <h3 className={styles.filterTitle}>Jours restants</h3>
                <select 
                  className={styles.select}
                  value={filters.days_remaining || ""}
                  onChange={(e) => updateFilters({ days_remaining: e.target.value })}
                >
                  <option value="">Tous</option>
                  <option value="7">&lt; 7 jours</option>
                  <option value="30">7 - 30 jours</option>
                </select>
              </div>

              {/* KYC Switch mock */}
              <div className={styles.filterSection} style={{ borderBottom: 'none' }}>
                <label className={styles.switchLabel}>
                  <span>Projets KYC Vérifiés</span>
                  <input type="checkbox" className={styles.switch} defaultChecked />
                </label>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* --- ZONE RÉSULTATS --- */}
        <main className={styles.mainContent}>
          
          {/* Header Résultats */}
          <div className={styles.resultsHeader}>
            <div className={styles.searchBar}>
              <Input 
                 placeholder="Rechercher une startup, un mot clé..." 
                 iconLeft={<Search size={18} />}
                 onChange={handleSearch}
                 defaultValue={filters.search || ""}
                 className={styles.searchInput}
              />
            </div>

            <div className={styles.resultsControls}>
              <div className={styles.resultsCount}>
                <strong>{data.count || 0}</strong> projets trouvés
              </div>
              
              <div className={styles.controlsRight}>
                <select className={styles.select} value={filters.ordering || ""} onChange={handleSort}>
                  <option value="">Trier par popularité</option>
                  <option value="-created_at">Plus récents</option>
                  <option value="end_date">Se terminant bientôt</option>
                  <option value="-raised_amount">Montant levé</option>
                </select>

                <div className={styles.viewToggles}>
                  <button 
                    className={`${styles.viewBtn} ${viewMode === 'grid' ? styles.activeView : ''}`}
                    onClick={() => setViewMode('grid')}
                  >
                    <GridIcon size={18} />
                  </button>
                  <button 
                    className={`${styles.viewBtn} ${viewMode === 'list' ? styles.activeView : ''}`}
                    onClick={() => setViewMode('list')}
                  >
                    <ListIcon size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Grille Projets */}
          {isLoading ? (
            <div className={`${styles.projectsGrid} ${viewMode === 'list' ? styles.listView : ''}`}>
               {Array.from({ length: 6 }).map((_, i) => <ProjectCardSkeleton key={i} />)}
            </div>
          ) : data.results?.length > 0 ? (
            <div className={`${styles.projectsGrid} ${viewMode === 'list' ? styles.listView : ''}`}>
               {data.results.map((project, index) => (
                  <div key={project.id || index} className={viewMode === 'list' ? styles.listCardWrapper : ''}>
                    <ProjectCard 
                      project={project} 
                      delay={index * 0.05} 
                      isFavorited={favoriteIds.has(project.id)}
                      onToggleFavorite={user?.role === 'investisseur' ? handleToggleFavorite : null}
                    />
                  </div>
               ))}
            </div>
          ) : (
            <div className={styles.emptyState}>
              <LayoutGrid size={64} className={styles.emptyIcon} />
              <h3>Aucun projet ne correspond à vos critères</h3>
              <p>Essayez de modifier vos filtres ou de réinitialiser la recherche.</p>
              <button className={styles.resetBtn} onClick={() => updateFilters({ sector: [], search: "" })}>
                Réinitialiser la recherche
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className={styles.pagination}>
              <button 
                className={styles.pageBtn} 
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Précédent
              </button>
              
              <div className={styles.pageNumbers}>
                {Array.from({ length: totalPages }).map((_, idx) => {
                  const pageNum = idx + 1;
                  return (
                    <button 
                      key={pageNum}
                      className={`${styles.pageNum} ${page === pageNum ? styles.activePage : ''}`}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button 
                className={styles.pageBtn} 
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Suivant
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Catalogue;
