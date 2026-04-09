import api from './api';

class InvestmentsService {
  /**
   * Initialise un investissement et retourne l'URL Stripe Checkout
   */
  async createInvestment(data) {
    const response = await api.post('/investments/', data);
    return response.data; // { checkout_url, investment_id }
  }

  /**
   * Redirige l'utilisateur vers Stripe
   */
  redirectToStripe(checkoutUrl) {
    window.location.href = checkoutUrl;
  }

  /**
   * Récupère le portefeuille d'investissements de l'utilisateur connecté
   */
  async getMyInvestments() {
    const response = await api.get('/investments/my/');
    return response.data;
  }
}

export default new InvestmentsService();
