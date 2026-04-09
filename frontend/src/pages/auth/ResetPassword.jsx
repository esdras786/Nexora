import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../../services/api';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import styles from './Login.module.css';

const resetSchema = z.object({
  password: z.string()
    .min(8, '8 caractères min')
    .regex(/[A-Z]/, '1 majuscule min')
    .regex(/[0-9]/, '1 chiffre min')
    .regex(/[\W_]/, '1 caractère spécial min'),
  passwordConfirm: z.string(),
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Les mots de passe ne correspondent pas",
  path: ["passwordConfirm"],
});

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(resetSchema)
  });

  const passwordValue = watch('password', '');
  let strengthScore = 0;
  if (passwordValue.length > 7) strengthScore++;
  if (/[A-Z]/.test(passwordValue)) strengthScore++;
  if (/[0-9]/.test(passwordValue)) strengthScore++;
  if (/[\W_]/.test(passwordValue)) strengthScore++;

  const getSegmentColor = (index) => {
    if (strengthScore <= 2 && index < strengthScore) return 'var(--color-danger)';
    if (strengthScore === 3 && index < strengthScore) return 'var(--color-warning)';
    if (strengthScore === 4 && index <= strengthScore) return 'var(--color-success)';
    return 'var(--border-default)';
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await api.put('/auth/reset-password/', {
        token: token,
        new_password: data.password,
        new_password_confirm: data.passwordConfirm
      });
      setIsSuccess(true);
      toast.success('Mot de passe réinitialisé.');
      setTimeout(() => navigate('/connexion'), 3000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Lien invalide ou expiré.');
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
        >
          {isSuccess ? (
             <div style={{ textAlign: 'center' }}>
               <CheckCircle size={64} color="var(--color-success)" style={{ margin: '0 auto 24px' }} />
               <h1 className={styles.title}>Mot de passe modifié !</h1>
               <p className={styles.subtitle} style={{ marginBottom: '30px' }}>
                 Vous allez être redirigé vers la page de connexion...
               </p>
               <Button as={Link} to="/connexion" fullWidth>
                 Se connecter maintenant
               </Button>
            </div>
          ) : (
            <>
              <div className={styles.formHeader}>
                 <h1 className={styles.title}>Nouveau mot de passe</h1>
                 <p className={styles.subtitle}>Créez un nouveau mot de passe sécurisé.</p>
              </div>

              <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <Input
                    type="password"
                    label="Nouveau mot de passe"
                    placeholder="••••••••"
                    iconLeft={<Lock size={18} />}
                    error={errors.password?.message}
                    {...register('password')}
                  />
                  <div style={{ display: 'flex', gap: '4px', height: '4px' }}>
                    {[0, 1, 2, 3].map(i => (
                      <div key={i} style={{ flex: 1, borderRadius: '2px', background: getSegmentColor(i), transition: '0.3s' }}></div>
                    ))}
                  </div>
                </div>

                <Input
                  type="password"
                  label="Confirmez le mot de passe"
                  placeholder="••••••••"
                  iconLeft={<Lock size={18} />}
                  error={errors.passwordConfirm?.message}
                  {...register('passwordConfirm')}
                />

                <Button type="submit" fullWidth loading={isLoading}>
                  Réinitialiser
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

export default ResetPassword;
