import api from './api';

export const SECTORS = [
  { value: 'FINTECH', label: 'Fintech', emoji: '💳' },
  { value: 'GREENTECH', label: 'GreenTech', emoji: '🌿' },
  { value: 'AI_TECH', label: 'IA & Tech', emoji: '🤖' },
  { value: 'AGRITECH', label: 'AgriTech', emoji: '🌾' },
  { value: 'SANTE', label: 'Santé', emoji: '🏥' },
  { value: 'EDUCATION', label: 'Éducation', emoji: '📚' },
  { value: 'ENERGIE', label: 'Énergie', emoji: '⚡' },
  { value: 'IMMO', label: 'Immobilier', emoji: '🏗️' },
  { value: 'AUTRE', label: 'Autre', emoji: '✨' }
];

export const PROJECT_STATUSES = [
  { value: 'DRAFT', label: 'Brouillon' },
  { value: 'SUBMITTED', label: 'Soumis' },
  { value: 'UNDER_REVIEW', label: 'En révision' },
  { value: 'APPROVED', label: 'En cours (Approuvé)' },
  { value: 'REJECTED', label: 'Refusé' },
  { value: 'COMPLETED', label: 'Terminé (Succès)' },
  { value: 'EXPIRED', label: 'Expiré' }
];

class ProjectsService {
  /**
   * Récupère la liste paginée et filtrée des projets
   */
  async getProjects(filters = {}, page = 1) {
    const params = new URLSearchParams();
    params.append('page', page);

    if (filters.search) params.append('search', filters.search);
    if (filters.sector && filters.sector.length > 0) {
      params.append('sector', filters.sector.join(','));
    }
    if (filters.min_amount) params.append('min_amount', filters.min_amount);
    if (filters.max_amount) params.append('max_amount', filters.max_amount);
    if (filters.status) params.append('status', filters.status);
    if (filters.days_remaining) params.append('days_remaining', filters.days_remaining);
    if (filters.ordering) params.append('ordering', filters.ordering);

    const response = await api.get(`/projects/?${params.toString()}`);
    return response.data;
  }

  /**
   * Récupère les détails complets d'un projet par son ID ou Slug
   */
  async getProject(idOrSlug) {
    const response = await api.get(`/projects/${idOrSlug}/`);
    return response.data;
  }

  /**
   * Crée un nouveau projet (Brouillon)
   */
  async createProject(data) {
    const response = await api.post('/projects/', data);
    return response.data;
  }

  /**
   * Met à jour partiellement un projet (Brouillon)
   */
  async updateProject(id, data) {
    const response = await api.patch(`/projects/${id}/update/`, data);
    return response.data;
  }

  /**
   * Soumet un projet pour révision par les admins
   */
  async submitProject(id) {
    const response = await api.post(`/projects/${id}/submit/`);
    return response.data;
  }

  /**
   * Publie une nouvelle mise à jour / actu
   */
  async createUpdate(projectId, data) {
    const response = await api.post(`/projects/${projectId}/updates/`, data);
    return response.data;
  }

  /**
   * Récupère les investisseurs d'un projet
   */
  async getProjectInvestors(id, page = 1) {
    const response = await api.get(`/projects/${id}/investors/?page=${page}`);
    return response.data;
  }
}

export default new ProjectsService();
