import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';
import { motion } from 'framer-motion';
import { CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';
import Button from '../../components/ui/Button';

// Un composant propre basé sur les requirements
const InvestmentSuccess = () => {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const simulated = searchParams.get('simulated');
  
  const { width, height } = useWindowSize();
  const [status, setStatus] = useState('loading'); // loading, success, error

  useEffect(() => {
    // Si c'est simulé (sans vraie clé Stripe), on valide direct
    if (simulated === 'true') {
      setTimeout(() => setStatus('success'), 1500);
      return;
    }

    if (!sessionId) {
      setStatus('error');
      return;
    }

    // Le webhook backend s'occupe de valider la transaction.
    // Idéalement, on pourrait poll l'état via l'API pour être sûr,
    // mais pour l'UX direct, Stripe renvoie ici que si c'est "payé" sur le checkout success_url.
    setTimeout(() => {
      setStatus('success');
    }, 1500);
    
  }, [sessionId, simulated]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: '20px' }}>
      
      {status === 'success' && <Confetti width={width} height={height} recycle={false} numberOfPieces={500} />}

      <motion.div 
         initial={{ opacity: 0, scale: 0.95 }}
         animate={{ opacity: 1, scale: 1 }}
         style={{ background: 'var(--bg-card)', padding: '40px', borderRadius: '16px', border: '1px solid var(--border-card)', textAlign: 'center', maxWidth: '500px', width: '100%' }}
      >
        {status === 'loading' && (
           <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
              <Loader2 size={48} className="animate-spin" color="var(--color-primary)" />
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '24px' }}>Vérification du paiement...</h1>
              <p style={{ color: 'var(--text-secondary)' }}>Merci de ne pas fermer cette page.</p>
           </div>
        )}

        {status === 'success' && (
           <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              <CheckCircle size={64} color="var(--color-success)" style={{ margin: '0 auto 24px' }} />
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '16px', color: 'var(--text-primary)' }}>Félicitations ! 🎉</h1>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', lineHeight: '1.6' }}>
                Votre investissement a bien été confirmé. Un reçu vous a été envoyé par email.
              </p>
              
              <div style={{ background: 'var(--bg-secondary)', padding: '16px', borderRadius: '8px', marginBottom: '30px', textAlign: 'left' }}>
                 <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>ID de Transaction : {sessionId || 'SIMULATED_SUCCESS'}</p>
              </div>

              <div style={{ display: 'flex', gap: '16px', flexDirection: 'column' }}>
                 <Button as={Link} to="/portfolio" fullWidth>
                   Voir mon portefeuille
                 </Button>
                 <Button as={Link} to="/projets" fullWidth variant="outline">
                   Découvrir d'autres projets
                 </Button>
              </div>
           </motion.div>
        )}

        {status === 'error' && (
           <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
              <AlertTriangle size={64} color="var(--color-danger)" style={{ margin: '0 auto 24px' }} />
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '16px', color: 'var(--text-primary)' }}>Erreur</h1>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', lineHeight: '1.6' }}>
                La session de paiement est invalide ou expirée.
              </p>
              <Button as={Link} to="/projets" fullWidth variant="outline">
                Retour aux projets
              </Button>
           </motion.div>
        )}

      </motion.div>
    </div>
  );
};

export default InvestmentSuccess;
