import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import { Mail, Lock, Rocket } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import styles from './Login.module.css';

const loginSchema = z.object({
  email: z.string().email('Format d\'email invalide'),
  password: z.string().min(1, 'Le mot de passe est requis'),
  rememberMe: z.boolean().optional(),
});

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { rememberMe: false }
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await login(data.email, data.password);
      toast.success('Connexion réussie !');
      // Redirection à gérer selon le rôle plus tard
      navigate('/');
    } catch (error) {
      const msg = error.response?.data?.message || 'Identifiants incorrects ou erreur serveur.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className={styles.container}>
      {/* Côté Gauche (Illustratif) */}
      <div className={styles.leftPanel}>
        <div className={styles.glowBlob}></div>
        <div className={styles.brand}>
          <Rocket color="var(--color-primary)" size={32} /> NEXORA
        </div>
        <div className={styles.quoteContainer}>
          <h2 className={styles.quote}>
             "Connectez vos ambitions avec des investisseurs engagés pour construire l'Afrique de demain."
          </h2>
          <div className={styles.stats}>
            <div className={styles.statItem}>
              <span className={styles.statValue}>250M€+</span>
              <span className={styles.statLabel}>Fonds levés</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statValue}>50k+</span>
              <span className={styles.statLabel}>Investisseurs vérifiés</span>
            </div>
          </div>
        </div>
      </div>

      {/* Côté Droit (Formulaire) */}
      <div className={styles.rightPanel}>
        <motion.div 
           className={styles.formCard}
           variants={containerVariants}
           initial="hidden"
           animate="visible"
        >
          <div className={styles.formHeader}>
             <motion.h1 className={styles.title} variants={itemVariants}>Bon retour parmi nous</motion.h1>
             <motion.p className={styles.subtitle} variants={itemVariants}>Connectez-vous à votre espace Nexora</motion.p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <motion.div variants={itemVariants}>
               <Input
                 id="email"
                 type="email"
                 label="Adresse email"
                 placeholder="exemple@nexora.io"
                 iconLeft={<Mail size={18} />}
                 error={errors.email?.message}
                 {...register('email')}
               />
            </motion.div>

            <motion.div variants={itemVariants}>
               <Input
                 id="password"
                 type="password"
                 label="Mot de passe"
                 placeholder="••••••••"
                 iconLeft={<Lock size={18} />}
                 error={errors.password?.message}
                 {...register('password')}
               />
            </motion.div>

            <motion.div className={styles.optionsRow} variants={itemVariants}>
              <label className={styles.checkboxLabel}>
                <input type="checkbox" {...register('rememberMe')} />
                Se souvenir de moi
              </label>
              <Link to="/mot-de-passe-oublie" className={styles.forgotLink}>
                Mot de passe oublié ?
              </Link>
            </motion.div>

            <motion.div variants={itemVariants}>
               <Button type="submit" fullWidth loading={isLoading}>
                  Se connecter
               </Button>
            </motion.div>

            <motion.div className={styles.divider} variants={itemVariants}>
               ou continuer avec
            </motion.div>

            <motion.div className={styles.oauthGrid} variants={itemVariants}>
               <button type="button" className={`${styles.oauthBtn} ${styles.googleBtn}`}>
                 Google
               </button>
               <button type="button" className={`${styles.oauthBtn} ${styles.linkedinBtn}`}>
                 LinkedIn
               </button>
            </motion.div>
          </form>

          <motion.div className={styles.registerPrompt} variants={itemVariants}>
            Pas encore de compte ? 
            <Link to="/inscription" className={styles.registerLink}>
              Inscrivez-vous
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
