import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { XCircle } from 'lucide-react';
import Button from '../../components/ui/Button';

const InvestmentCancel = () => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)', padding: '20px' }}>
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         style={{ background: 'var(--bg-card)', padding: '40px', borderRadius: '16px', border: '1px solid var(--border-card)', textAlign: 'center', maxWidth: '500px', width: '100%' }}
      >
        <XCircle size={64} color="var(--text-muted)" style={{ margin: '0 auto 24px' }} />
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', marginBottom: '16px', color: 'var(--text-primary)' }}>Paiement annulé</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '30px', lineHeight: '1.6' }}>
          Vous avez annulé le processus de paiement. Aucun montant n'a été prélevé sur votre carte.
        </p>

        <Button as={Link} to="/projets" fullWidth variant="outline">
          Explorer les projets
        </Button>
      </motion.div>
    </div>
  );
};

export default InvestmentCancel;
