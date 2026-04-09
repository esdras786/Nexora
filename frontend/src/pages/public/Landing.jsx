import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useAnimation, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, ShieldCheck, Activity, MessageSquare, CheckCircle, Earth, Smartphone, Star, Rocket } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Button from '../../components/ui/Button';
import ProjectCard from '../../components/shared/ProjectCard';
import styles from './Landing.module.css';

// --- DATA FICTIVES ---
const featuredProjects = [
  {
    id: 1,
    title: "EcoSolar Tech",
    description: "Connecter les villages isolés du Sénégal avec des mini-réseaux 100% solaires et abordables.",
    sector: "ENERGIE",
    image: null,
    raised: 117000,
    target: 150000,
    investors: 156,
    daysLeft: 12,
    status: "EN_COURS"
  },
  {
    id: 2,
    title: "AgriDigital Africa",
    description: "Plateforme IA pour optimiser les récoltes et sécuriser les revenus de 10 000 agriculteurs ivoiriens.",
    sector: "AGRICULTURE",
    image: null,
    raised: 45000,
    target: 100000,
    investors: 89,
    daysLeft: 28,
    status: "EN_COURS"
  },
  {
    id: 3,
    title: "MedConnect",
    description: "L'application de téléconsultation qui démocratise l'accès aux soins de santé primaires au Cameroun.",
    sector: "SANTE",
    image: null,
    raised: 92000,
    target: 100000,
    investors: 234,
    daysLeft: 5,
    status: "EN_COURS"
  }
];

const features = [
  { icon: <ShieldCheck size={24} />, title: "Sécurisé & Transparent", desc: "Processus KYC complet et transactions sécurisées par Stripe." },
  { icon: <Activity size={24} />, title: "Suivi en temps réel", desc: "Dashboards analytiques clairs pour piloter vos investissements." },
  { icon: <MessageSquare size={24} />, title: "Communication directe", desc: "Messagerie intégrée pour échanger entre fondateurs et investisseurs." },
  { icon: <CheckCircle size={24} />, title: "Projets vérifiés", desc: "Audit rigoureux de chaque projet avant publication." },
  { icon: <Earth size={24} />, title: "Impact local", desc: "Concentration exclusive sur l'écosystème tech Africain." },
  { icon: <Smartphone size={24} />, title: "100% Responsive", desc: "Une expérience fluide sur mobile, tablette et desktop." },
];

const testimonials = [
  {
    name: "Amina Diallo",
    role: "Fondatrice AgriDigital",
    type: "Porteur",
    content: "Nexora nous a permis de lever 100k€ en un temps record. La plateforme est très intuitive et le support exceptionnel.",
    initial: "A"
  },
  {
    name: "Marc Laurent",
    role: "Business Angel",
    type: "Investisseur",
    content: "La qualité du deal flow africain sur Nexora est inégalée. Le processus d'investissement est transparent et rapide.",
    initial: "M"
  },
  {
    name: "Sarah Kouassi",
    role: "Investisseuse Particulier",
    type: "Investisseur",
    content: "J'investis pour l'avenir de mon continent. Nexora me permet de le faire facilement avec des montants accessibles.",
    initial: "S"
  }
];

// --- COMPOSANT ANIMATED COUNTER ---
const AnimatedCounter = ({ from, to, duration = 2, suffix = "" }) => {
  const [count, setCount] = useState(from);
  const nodeRef = useRef(null);
  const inView = useInView(nodeRef, { once: true, margin: "0px 0px -50px 0px" });

  useEffect(() => {
    if (inView) {
      let startTimestamp = null;
      const step = (timestamp) => {
        if (!startTimestamp) startTimestamp = timestamp;
        const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
        setCount(Math.floor(progress * (to - from) + from));
        if (progress < 1) {
          window.requestAnimationFrame(step);
        }
      };
      window.requestAnimationFrame(step);
    }
  }, [inView, from, to, duration]);

  return <span ref={nodeRef}>{count.toLocaleString('fr-FR')}{suffix}</span>;
};


// --- PAGE PRINCIPALE ---
const Landing = () => {
  const [activeTab, setActiveTab] = useState('investor'); // 'investor' | 'founder'

  return (
    <div className={styles.wrapper}>
      {/* SECTION 1 : NAVBAR */}
      <Navbar />

      {/* SECTION 2 : HERO */}
      <section className={styles.heroSection}>
        <div className={styles.heroGradient}></div>
        <div className={styles.heroGridBg}></div>
        
        <div className={`container ${styles.heroContainer}`}>
          <div className={styles.heroContent}>
            
            <motion.div 
              className={styles.heroBadge}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              🚀 Plateforme #1 en Afrique francophone
            </motion.div>

            <motion.h1 
              className={styles.heroTitle}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Investissez dans l'avenir de <span className={styles.textGradient}>l'Afrique</span>.<br/>
              <span className={styles.heroSubtitleBlock}>Financez les startups qui changent le monde.</span>
            </motion.h1>

            <motion.p 
              className={styles.heroDesc}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
            >
              Connectez porteurs de projets innovants et investisseurs qualifiés sur la plateforme de référence du continent.
            </motion.p>

            <motion.div 
              className={styles.heroActions}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Button as={Link} to="/projets" size="lg" rightIcon={<ArrowRight size={20}/>}>
                Découvrir les projets
              </Button>
              <Button as={Link} to="/inscription" variant="ghost" size="lg">
                Je suis porteur de projet
              </Button>
            </motion.div>

            <motion.div 
              className={styles.heroStatsRow}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              <div className={styles.heroStat}>
                <span className={styles.heroStatValue}><AnimatedCounter from={0} to={250} suffix="M€+" /></span>
                <span className={styles.heroStatLabel}>Levés</span>
              </div>
              <div className={styles.heroStatSeparator}></div>
              <div className={styles.heroStat}>
                <span className={styles.heroStatValue}><AnimatedCounter from={0} to={1500} suffix="+" /></span>
                <span className={styles.heroStatLabel}>Startups financées</span>
              </div>
              <div className={styles.heroStatSeparator}></div>
              <div className={styles.heroStat}>
                <span className={styles.heroStatValue}><AnimatedCounter from={0} to={50000} suffix="+" /></span>
                <span className={styles.heroStatLabel}>Investisseurs</span>
              </div>
            </motion.div>

          </div>

          <div className={styles.heroVisual}>
             <div className={styles.blob1}></div>
             <div className={styles.blob2}></div>
             <motion.div 
               className={styles.dashboardMockup}
               animate={{ y: [0, -15, 0] }}
               transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
             >
               {/* SVG Mockup abstrait d'un Dashboard */}
               <svg viewBox="0 0 600 400" className={styles.mockupSvg}>
                 <rect x="0" y="0" width="600" height="400" rx="12" fill="var(--bg-secondary)" stroke="var(--border-card)" strokeWidth="2" />
                 <rect x="0" y="0" width="600" height="40" rx="12" fill="var(--bg-card)" />
                 <circle cx="20" cy="20" r="5" fill="#EF4444" />
                 <circle cx="40" cy="20" r="5" fill="#F59E0B" />
                 <circle cx="60" cy="20" r="5" fill="#10B981" />
                 
                 {/* Contenu mockup */}
                 <rect x="30" y="70" width="150" height="100" rx="8" fill="var(--color-primary-glow)" />
                 <rect x="200" y="70" width="370" height="200" rx="8" fill="rgba(255,255,255,0.02)" stroke="var(--border-default)" strokeWidth="1" />
                 <rect x="30" y="190" width="150" height="80" rx="8" fill="rgba(255,255,255,0.02)" />
                 <rect x="30" y="290" width="540" height="80" rx="8" fill="rgba(255,255,255,0.02)" />
                 
                 {/* Ligne graphique */}
                 <path d="M 220 220 Q 260 180 300 210 T 360 150 T 450 170 T 540 100" fill="none" stroke="var(--color-primary)" strokeWidth="3" />
                 <circle cx="540" cy="100" r="5" fill="var(--color-primary)" />
               </svg>
             </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 3 : COMMENT ÇA MARCHE */}
      <section className={styles.howSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Comment ça marche ?</h2>
          </div>

          <div className={styles.tabsContainer}>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'investor' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('investor')}
            >
              Je suis investisseur
            </button>
            <button 
              className={`${styles.tabBtn} ${activeTab === 'founder' ? styles.activeTab : ''}`}
              onClick={() => setActiveTab('founder')}
            >
              Je suis porteur de projet
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div 
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className={styles.stepsGrid}
            >
              {activeTab === 'investor' ? (
                <>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>1</div>
                    <h3 className={styles.stepTitle}>Créer un compte</h3>
                    <p className={styles.stepDesc}>Inscription rapide et validation KYC sécurisée.</p>
                  </div>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>2</div>
                    <h3 className={styles.stepTitle}>Explorer</h3>
                    <p className={styles.stepDesc}>Parcourez des dizaines de startups vérifiées par nos experts.</p>
                  </div>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>3</div>
                    <h3 className={styles.stepTitle}>Investir</h3>
                    <p className={styles.stepDesc}>Participez à partir de petits montants par carte ou virement.</p>
                  </div>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>4</div>
                    <h3 className={styles.stepTitle}>Suivre</h3>
                    <p className={styles.stepDesc}>Consultez votre portfolio et interagissez avec les fondateurs.</p>
                  </div>
                </>
              ) : (
                <>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>1</div>
                    <h3 className={styles.stepTitle}>S'inscrire</h3>
                    <p className={styles.stepDesc}>Créez votre profil porteur de projet en quelques minutes.</p>
                  </div>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>2</div>
                    <h3 className={styles.stepTitle}>Soumettre</h3>
                    <p className={styles.stepDesc}>Présentez votre projet, votre équipe et vos besoins financiers.</p>
                  </div>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>3</div>
                    <h3 className={styles.stepTitle}>Validation</h3>
                    <p className={styles.stepDesc}>Audit express par notre comité de sélection.</p>
                  </div>
                  <div className={styles.stepCard}>
                    <div className={styles.stepNum}>4</div>
                    <h3 className={styles.stepTitle}>Lever</h3>
                    <p className={styles.stepDesc}>Collectez des fonds et développez votre entreprise.</p>
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* SECTION 4 : PROJETS EN VEDETTE */}
      <section className={styles.projectsSection}>
        <div className="container">
          <div className={styles.sectionHeaderLine}>
            <div>
              <h2 className={styles.sectionTitle}>Projets en cours de financement</h2>
            </div>
            <Link to="/projets" className={styles.viewAllLink}>
              Voir tous les projets <ArrowRight size={16} />
            </Link>
          </div>

          <div className={styles.projectsGrid}>
            {featuredProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} delay={index * 0.15} />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5 : POURQUOI NEXORA */}
      <section className={styles.featuresSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Pourquoi choisir Nexora ?</h2>
          </div>

          <div className={styles.featuresGrid}>
            {features.map((feat, index) => (
              <motion.div 
                key={index} 
                className={styles.featureCard}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <div className={styles.featIcon}>{feat.icon}</div>
                <h3 className={styles.featTitle}>{feat.title}</h3>
                <p className={styles.featDesc}>{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6 : TÉMOIGNAGES */}
      <section className={styles.testimonialsSection}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Ils nous font confiance</h2>
          </div>

          <div className={styles.testimonialsGrid}>
            {testimonials.map((t, idx) => (
              <motion.div 
                key={idx} 
                className={styles.testimonyCard}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
              >
                <div className={styles.stars}>
                  {[1,2,3,4,5].map(s => <Star key={s} size={16} fill="var(--color-warning)" color="var(--color-warning)" />)}
                </div>
                <p className={styles.testimonyContent}>"{t.content}"</p>
                <div className={styles.testimonyAuthor}>
                  <div className={styles.avatar}>{t.initial}</div>
                  <div>
                    <div className={styles.authorName}>{t.name}</div>
                    <div className={styles.authorRole}>{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 : CTA FINAL */}
      <section className={styles.ctaSection}>
        <div className="container">
          <motion.div 
            className={styles.ctaBox}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className={styles.ctaTitle}>Prêt à investir dans l'avenir ?</h2>
            <p className={styles.ctaSubtitle}>Rejoignez 50 000 investisseurs qui font confiance à Nexora pour bâtir l'écosystème africain de demain.</p>
            <div className={styles.ctaActions}>
              <Button as={Link} to="/inscription" size="lg" style={{ backgroundColor: '#fff', color: 'var(--color-primary)' }}>
                Commencer maintenant
              </Button>
              <Button as={Link} to="/a-propos" size="lg" style={{ background: 'transparent', border: '1px solid #fff', color: '#fff' }}>
                En savoir plus
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 8 : FOOTER */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerGrid}>
            <div className={styles.footerColInfo}>
              <Link to="/" className={styles.footerLogo}>
                 <Rocket size={24} /> NEXORA
              </Link>
              <p className={styles.footerTagline}>
                La plateforme de crowdfunding direct pour les startups tech de l'Afrique francophone.
              </p>
            </div>
            <div className={styles.footerCol}>
              <h4 className={styles.footerTitle}>Plateforme</h4>
              <Link to="/projets">Projets</Link>
              <Link to="/a-propos">À propos</Link>
              <Link to="/faq">FAQ</Link>
            </div>
            <div className={styles.footerCol}>
              <h4 className={styles.footerTitle}>Investisseurs</h4>
              <Link to="/inscription">Rejoindre Nexora</Link>
              <Link to="/guide-investisseur">Guide d'investissement</Link>
              <Link to="/fiscalite">Avantages fiscaux</Link>
            </div>
            <div className={styles.footerCol}>
              <h4 className={styles.footerTitle}>Légal</h4>
              <Link to="/cgu">CGU</Link>
              <Link to="/confidentialite">Confidentialité</Link>
              <Link to="/mentions-legales">Mentions légales</Link>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>&copy; {new Date().getFullYear()} Nexora Platform. Tous droits réservés.</p>
            <div className={styles.socials}>
               {/* Placeholders pour réseaux sociaux */}
               <div className={styles.socialIcon}>IN</div>
               <div className={styles.socialIcon}>TW</div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
