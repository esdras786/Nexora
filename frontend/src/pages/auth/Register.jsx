import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, TrendingUp, User, Mail, Lock } from 'lucide-react';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import styles from './Register.module.css';

const registerSchema = z.object({
  firstName: z.string().min(2, 'Le prénom doit contenir au moins 2 caractères'),
  lastName: z.string().min(2, 'Le nom doit contenir au moins 2 caractères'),
  email: z.string().email('Format d\'email invalide'),
  password: z.string()
    .min(8, '8 caractères minimum')
    .regex(/[A-Z]/, '1 majuscule minimum')
    .regex(/[0-9]/, '1 chiffre minimum')
    .regex(/[\W_]/, '1 caractère spécial minimum'),
  passwordConfirm: z.string(),
  acceptTerms: z.literal(true, {
    errorMap: () => ({ message: 'Vous devez accepter les conditions.' }),
  }),
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Les mots de passe ne correspondent pas",
  path: ["passwordConfirm"],
});

const Register = () => {
  const { register: registerApi } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState(null); // 'porteur' ou 'investisseur'
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const passwordValue = watch('password', '');

  // Calcul force du mot de passe
  let strengthScore = 0;
  if (passwordValue.length > 7) strengthScore++;
  if (/[A-Z]/.test(passwordValue)) strengthScore++;
  if (/[0-9]/.test(passwordValue)) strengthScore++;
  if (/[\W_]/.test(passwordValue)) strengthScore++;

  const getSegmentColor = (index) => {
    if (strengthScore === 0) return 'var(--border-default)';
    if (strengthScore <= 2 && index < strengthScore) return 'var(--color-danger)';
    if (strengthScore === 3 && index < strengthScore) return 'var(--color-warning)';
    if (strengthScore === 4 && index <= strengthScore) return 'var(--color-success)';
    return 'var(--border-default)';
  };

  const handleNextStep = () => {
    if (!selectedRole) {
      toast.error('Veuillez sélectionner un profil.');
      return;
    }
    setStep(2);
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const payload = {
        first_name: data.firstName,
        last_name: data.lastName,
        email: data.email,
        password: data.password,
        role: selectedRole
      };
      const res = await registerApi(payload);
      toast.success(res.message);
      // Rediriger vers page de notification ou login
      navigate('/connexion');
    } catch (error) {
       let errorMsg = 'Erreur lors de l\'inscription.';
       const eData = error.response?.data;
       
       // Extraction intelligente des erreurs depuis DRF
       if (eData && eData.details) {
         if (eData.details.email) errorMsg = 'Cet email est déjà utilisé.';
         else errorMsg = 'Certaines données sont invalides.';
       }
       toast.error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.glowBg}></div>
      
      <div className={styles.card}>
        <div className={styles.header}>
           <h1 className={styles.title}>Rejoindre Nexora</h1>
           <p className={styles.subtitle}>Créez votre compte en quelques secondes</p>
        </div>

        {/* Wizard Progress */}
        <div className={styles.progressRow}>
           <div className={`${styles.stepIndicator} ${step >= 1 ? styles.active : ''} ${step > 1 ? styles.completed : ''}`}>
             <div className={styles.stepDot}>1</div>
             Profil
           </div>
           <div className={styles.progressDiv}></div>
           <div className={`${styles.stepIndicator} ${step === 2 ? styles.active : ''}`}>
             <div className={styles.stepDot}>2</div>
             Informations
           </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className={styles.rolesGrid}>
                {/* Role: Porteur */}
                <div 
                  className={`${styles.roleCard} ${selectedRole === 'porteur' ? styles.selected : ''}`}
                  onClick={() => setSelectedRole('porteur')}
                >
                  <div className={styles.roleIconContainer}>
                    <Rocket size={24} />
                  </div>
                  <div className={styles.roleTitle}>Porteur de Projet</div>
                  <div className={styles.roleDesc}>Levée de fonds pour concrétiser des projets ambitieux en Afrique.</div>
                  <ul className={styles.roleFeatures}>
                    <li>Soumission simplifiée</li>
                    <li>Visibilité accrue</li>
                    <li>Tableau de bord de suivi</li>
                  </ul>
                </div>

                {/* Role: Investisseur */}
                <div 
                  className={`${styles.roleCard} ${selectedRole === 'investisseur' ? styles.selected : ''}`}
                  onClick={() => setSelectedRole('investisseur')}
                >
                  <div className={styles.roleIconContainer}>
                    <TrendingUp size={24} />
                  </div>
                  <div className={styles.roleTitle}>Investisseur</div>
                  <div className={styles.roleDesc}>Participez au financement de la nouvelle génération d'acteurs.</div>
                  <ul className={styles.roleFeatures}>
                    <li>Accès projets vérifiés</li>
                    <li>Portefeuille diversifié</li>
                    <li>Retours sur investissement</li>
                  </ul>
                </div>
              </div>

              <Button onClick={handleNextStep} fullWidth size="lg">
                Continuer
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <div className={styles.row}>
                  <Input
                    label="Prénom"
                    placeholder="Jean"
                    iconLeft={<User size={18} />}
                    error={errors.firstName?.message}
                    {...register('firstName')}
                  />
                  <Input
                    label="Nom"
                    placeholder="Dupont"
                    iconLeft={<User size={18} />}
                    error={errors.lastName?.message}
                    {...register('lastName')}
                  />
                </div>

                <Input
                  type="email"
                  label="Adresse email"
                  placeholder="exemple@nexora.io"
                  iconLeft={<Mail size={18} />}
                  error={errors.email?.message}
                  {...register('email')}
                />

                <div className={styles.passwordGroup}>
                  <Input
                    type="password"
                    label="Mot de passe"
                    placeholder="••••••••"
                    iconLeft={<Lock size={18} />}
                    error={errors.password?.message}
                    {...register('password')}
                  />
                  {/* Strength Indicator */}
                  <div className={styles.strengthBar}>
                    <div className={styles.strengthSegment} style={{ background: getSegmentColor(0) }}></div>
                    <div className={styles.strengthSegment} style={{ background: getSegmentColor(1) }}></div>
                    <div className={styles.strengthSegment} style={{ background: getSegmentColor(2) }}></div>
                    <div className={styles.strengthSegment} style={{ background: getSegmentColor(3) }}></div>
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

                <div className={styles.checkboxContainer}>
                  <input 
                    type="checkbox" 
                    id="acceptTerms" 
                    className={styles.checkbox} 
                    {...register('acceptTerms')}
                  />
                  <label htmlFor="acceptTerms" className={styles.checkboxLabel}>
                    J'accepte les <Link to="/cgu" className={styles.link}>conditions d'utilisation</Link> et la <Link to="/confidentialite" className={styles.link}>politique de confidentialité</Link>.
                    {errors.acceptTerms && <div style={{color: 'var(--color-danger)', fontSize: '12px', marginTop: '4px'}}>{errors.acceptTerms.message}</div>}
                  </label>
                </div>

                <div className={styles.row} style={{ marginTop: '10px' }}>
                   <Button type="button" variant="ghost" onClick={() => setStep(1)} disabled={isLoading}>
                     Retour
                   </Button>
                   <Button type="submit" loading={isLoading}>
                     Créer mon compte
                   </Button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className={styles.loginPrompt}>
          Vous avez déjà un compte ? <Link to="/connexion" className={styles.link}>Connectez-vous</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
