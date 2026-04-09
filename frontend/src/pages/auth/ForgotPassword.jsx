import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import styles from './Login.module.css'; // On réutilise les styles containers de login

const forgotSchema = z.object({
  email: z.string().email('Format d\'email invalide'),
});

const ForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(forgotSchema)
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await api.post('/auth/forgot-password/', { email: data.email });
      setSubmittedEmail(data.email);
      setIsSuccess(true);
    } catch (error) {
      toast.error('Erreur lors de la demande. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container} style={{ justifyContent: 'center' }}>
      <div className={styles.glowBlob} style={{ left: '50%', transform: 'translateX(-50%)' }}></div>
      <div className={styles.rightPanel} style={{ maxWidth: '100%' }}>
        <motion.div 
           className={styles.formCard}
           initial={{ opacity: 0, scale: 0.95 }}
           animate={{ opacity: 1, scale: 1 }}
           transition={{ duration: 0.4 }}
        >
          {isSuccess ? (
            <div style={{ textAlign: 'center' }}>
               <div style={{ background: 'var(--color-primary-glow)', width: '80px', height: '80px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                 <Send size={40} color="var(--color-primary)" />
               </div>
               <h1 className={styles.title}>Vérifiez votre boîte mail</h1>
               <p className={styles.subtitle} style={{ marginBottom: '30px' }}>
                 Un lien de réinitialisation a été envoyé à <strong>{submittedEmail}</strong>.
               </p>
               <Button as={Link} to="/connexion" fullWidth leftIcon={<ArrowLeft size={18} />}>
                 Retour à la connexion
               </Button>
            </div>
          ) : (
            <>
              <div className={styles.formHeader}>
                 <h1 className={styles.title}>Mot de passe oublié</h1>
                 <p className={styles.subtitle}>Entrez votre email pour recevoir un lien de réinitialisation.</p>
              </div>

              <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <Input
                  id="email"
                  type="email"
                  label="Adresse email"
                  placeholder="exemple@nexora.io"
                  iconLeft={<Mail size={18} />}
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Button type="submit" fullWidth loading={isLoading}>
                  Envoyer le lien
                </Button>
              </form>

              <div className={styles.registerPrompt}>
                <Link to="/connexion" className={styles.registerLink} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <ArrowLeft size={16} /> Retour à la connexion
                </Link>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPassword;
