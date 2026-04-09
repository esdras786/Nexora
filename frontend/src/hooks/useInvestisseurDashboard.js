import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const useInvestisseurDashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const [data, setData] = useState({ kpis: {}, portfolio: [], diversification: [], transactions: [], suggested_projects: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'investisseur') {
        setIsLoading(false);
        return;
    }

    const fetchDashboard = async () => {
      try {
        const response = await api.get('/auth/dashboard/investisseur/');
        setData(response.data);
      } catch (err) {
        console.error('Erreur dashboard investisseur:', err);
        setError('Impossible de charger le tableau de bord.');
        
        // FAKE DATA POUR LA DEMO ET LE DEV SI LE BACKEND N'EST PAS PEUPLE
        setData({
          kpis: {
            total_invested: 12500,
            portfolio_count: 5,
            estimated_roi_percent: 8.5,
            watchlist_count: 3
          },
          portfolio: [
            { 
               id: 1, 
               "project": { id: 1, title: 'EcoSolar Tech', slug: 'ecosolar-tech', sector: 'ENERGIE' }, 
               "amount": 5000, 
               "tier": "Solar Partner", 
               "progress_percent": 85, 
               "status": "APPROVED",
               "created_at": new Date()
            },
            { 
               id: 2, 
               "project": { id: 2, title: 'AgriDigital Africa', slug: 'agridigital', sector: 'AGRICULTURE' }, 
               "amount": 7500, 
               "tier": "Seed", 
               "progress_percent": 100, 
               "status": "COMPLETED",
               "created_at": new Date()
            }
          ],
          diversification: [
            { sector: 'ENERGIE', amount: 5000, percentage: 40 },
            { sector: 'AGRICULTURE', amount: 7500, percentage: 60 }
          ],
          transactions: [
             { id: 1, project_name: 'EcoSolar Tech', amount: 5000, type: 'INVESTMENT', status: 'SUCCESS', created_at: new Date() },
             { id: 2, project_name: 'AgriDigital Africa', amount: 7500, type: 'INVESTMENT', status: 'SUCCESS', created_at: new Date() }
          ],
          suggested_projects: []
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboard();
  }, [isAuthenticated, user]);

  return { data, isLoading, error };
};
