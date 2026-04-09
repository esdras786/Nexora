import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import api from '../../services/api';
import Button from '../../components/ui/Button';
import styles from './Login.module.css';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // loading, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verify = async () => {
      try {
        const res = await api.get(`/auth/verify-email/${token}/`);
        setStatus('success');
        setMessage(res.data.message || 'Email vérifié ! Vous pouvez maintenant vous connecter.');
      } catch (error) {
        setStatus('error');
        setMessage(error.response?.data?.message || 'Lien invalide ou expiré.');
      }
    };
    verify();
  }, [token]);

  return (
    <div className={styles.container} style={{ justifyContent: 'center' }}>
      <div className={styles.glowBlob} style={{ left: '50%', transform: 'translateX(-50%)' }}></div>
      <div className={styles.rightPanel} style={{ maxWidth: '100%' }}>
        <motion.div 
           className={styles.formCard}
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           style={{ textAlign: 'center', padding: '40px' }}
        >
          {status === 'loading' && (
             <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                <Loader2 size={48} className="animate-spin" color="var(--color-primary)" />
                <h2 className={styles.title}>Vérification en cours...</h2>
                <p className={styles.subtitle}>Merci de patienter quelques instants.</p>
             </div>
          )}

          {status === 'success' && (
             <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                <CheckCircle size={64} color="var(--color-success)" style={{ margin: '0 auto 24px' }} />
                <h2 className={styles.title}>Email vérifié !</h2>
                <p className={styles.subtitle} style={{ marginBottom: '30px' }}>{message}</p>
                <Button as={Link} to="/connexion" fullWidth>
                  Aller à la connexion
                </Button>
             </motion.div>
          )}

          {status === 'error' && (
             <motion.div initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                <XCircle size={64} color="var(--color-danger)" style={{ margin: '0 auto 24px' }} />
                <h2 className={styles.title}>Échec de vérification</h2>
                <p className={styles.subtitle} style={{ marginBottom: '30px' }}>{message}</p>
                
                <div style={{ display: 'flex', gap: '16px', flexDirection: 'column' }}>
                   <Button variant="outline" as={Link} to="/connexion" fullWidth>
                     Retour à l'accueil
                   </Button>
                </div>
             </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VerifyEmail;
