import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const usePorteurDashboard = () => {
  const { isAuthenticated, user } = useAuth();
  const [data, setData] = useState({ kpis: {}, projects: [], chart_data: [], recent_notifications: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated || user?.role !== 'porteur') {
        setIsLoading(false);
        return;
    }

    const fetchDashboard = async () => {
      try {
        const response = await api.get('/auth/dashboard/porteur/');
        setData(response.data);
      } catch (err) {
        console.error('Erreur dashboard porteur:', err);
        setError('Impossible de charger le tableau de bord.');
        
        // FAKE DATA POUR LA DEMO ET LE DEV SI LE BACKEND N'EST PAS PEUPLE
        setData({
          kpis: {
            total_raised: 117000,
            total_raised_delta_percent: 12.5,
            active_projects_count: 2,
            total_investors: 156,
            total_investors_delta: 24,
            avg_progress_percent: 65.4,
            days_remaining_avg: 18
          },
          projects: [
            { id: 1, title: 'EcoSolar Tech', sector: 'ENERGIE', progress_percentage: 78, status: 'APPROVED', investors_count: 156 },
            { id: 2, title: 'AgriDigital Africa', sector: 'AGRICULTURE', progress_percentage: 45, status: 'APPROVED', investors_count: 89 },
          ],
          chart_data: [
            { date: '10/06', amount: 10000 },
            { date: '11/06', amount: 25000 },
            { date: '12/06', amount: 45000 },
            { date: '13/06', amount: 65000 },
            { date: '14/06', amount: 117000 },
          ],
          recent_notifications: [
            { id: 1, title: "Nouvel investissement", message: "Marc L. a investi 5000€", created_at: new Date() }
          ]
        });
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboard();
  }, [isAuthenticated, user]);

  return { data, isLoading, error };
};
