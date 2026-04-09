import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { ShieldCheck, Lightbulb, Heart, Linkedin, ArrowRight, Rocket } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Button from '../../components/ui/Button';
import styles from './APropos.module.css';

// ─── DATA ────────────────────────────────────────────────────────────────────

const stats = [
  { value: '500+', label: 'Projets soumis' },
  { value: '150+', label: 'Investisseurs' },
  { value: '12',   label: 'Pays représentés' },
  { value: '5M XOF', label: 'Levés sur la plateforme' },
];

const values = [
  {
    icon: <ShieldCheck size={32} />,
    title: 'Transparence',
    desc: 'Chaque transaction, chaque décision est documentée et accessible. Nos investisseurs ont une visibilité totale sur l\'usage des fonds.',
  },
  {
    icon: <Lightbulb size={32} />,
    title: 'Innovation',
    desc: 'Nous cultivons l\'audace des idées disruptives. Nexora est une rampe de lancement pour les solutions technologiques qui redéfinissent l\'Afrique.',
  },
  {
    icon: <Heart size={32} />,
    title: 'Impact social',
    desc: 'Chaque euro investi sur Nexora contribue directement au développement de l\'écosystème tech africain francophone.',
  },
];

const team = [
  {
    name: 'COMLAN Léonce',
    role: 'Développeur Full-Stack',
    seed: 'COMLANLeonce',
    linkedin: '#',
  },
  {
    name: 'OKAFOR Esdras',
    role: 'Développeur Full-Stack',
    seed: 'OKAFOREsdras',
    linkedin: '#',
  },
];

// ─── ANIMATION VARIANTS ──────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.12, ease: 'easeOut' },
  }),
};

// ─── COMPOSANT SECTION HEADER ────────────────────────────────────────────────

const SectionHeader = ({ label, title, subtitle }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -60px 0px' });

  return (
    <motion.div
      ref={ref}
      className={styles.sectionHeader}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      variants={fadeUp}
    >
      {label && <span className={styles.sectionLabel}>{label}</span>}
      <h2 className={styles.sectionTitle}>{title}</h2>
      {subtitle && <p className={styles.sectionSubtitle}>{subtitle}</p>}
    </motion.div>
  );
};

// ─── PAGE PRINCIPALE ─────────────────────────────────────────────────────────

const APropos = () => {
  const storyRef = useRef(null);
  const storyInView = useInView(storyRef, { once: true, margin: '0px 0px -60px 0px' });

  return (
    <div className={styles.wrapper}>
      <Navbar />

      {/* ── SECTION 1 : HERO ── */}
      <section className={styles.heroSection}>
        <div className={styles.heroGradient} />
        <div className={styles.heroGridBg} />

        <div className={`container ${styles.heroContainer}`}>
          <motion.div
            className={styles.heroBadge}
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            🌍 Notre Mission
          </motion.div>

          <motion.h1
            className={styles.heroTitle}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Construire les ponts du{' '}
            <span className={styles.textGradient}>financement africain</span>
          </motion.h1>

          <motion.p
            className={styles.heroDesc}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            Nexora connecte les porteurs de projets innovants avec des investisseurs
            engagés dans la croissance de l'Afrique.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <Button as={Link} to="/projets" size="lg" rightIcon={<ArrowRight size={20} />}>
              Explorer les projets
            </Button>
          </motion.div>
        </div>
      </section>

      {/* ── SECTION 2 : NOTRE HISTOIRE + STATS ── */}
      <section className={styles.storySection}>
        <div className="container">
          <div className={styles.storyGrid} ref={storyRef}>
            {/* Colonne texte */}
            <motion.div
              className={styles.storyText}
              initial="hidden"
              animate={storyInView ? 'visible' : 'hidden'}
              variants={fadeUp}
            >
              <span className={styles.sectionLabel}>Notre Histoire</span>
              <h2 className={styles.storyTitle}>
                Un projet académique devenu une vision continent
              </h2>
              <p className={styles.storyParagraph}>
                Nexora est né dans le cadre d'un Travail de Fin d'Études (TFE) visant à
                répondre à un défi réel : le manque de plateforme de financement participatif
                dédiée aux startups technologiques d'Afrique francophone.
              </p>
              <p className={styles.storyParagraph}>
                Face à un marché où 90 % des entrepreneurs peinent à accéder à des capitaux,
                Nexora propose une solution complète — vérification de projets, gestion des
                investissements et suivi en temps réel — pensée pour la réalité du terrain africain.
              </p>
              <p className={styles.storyParagraph}>
                Aujourd'hui, la plateforme ambitionne de devenir la référence du crowdfunding
                technologique en Afrique francophone.
              </p>
            </motion.div>

            {/* Colonne stats */}
            <div className={styles.statsGrid}>
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  className={styles.statCard}
                  initial="hidden"
                  animate={storyInView ? 'visible' : 'hidden'}
                  custom={i}
                  variants={fadeUp}
                >
                  <span className={styles.statValue}>{stat.value}</span>
                  <span className={styles.statLabel}>{stat.label}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 3 : NOS VALEURS ── */}
      <section className={styles.valuesSection}>
        <div className="container">
          <SectionHeader
            label="Ce qui nous guide"
            title="Nos Valeurs"
            subtitle="Des principes fondateurs qui orientent chaque décision de la plateforme."
          />

          <div className={styles.valuesGrid}>
            {values.map((val, i) => (
              <motion.div
                key={val.title}
                className={styles.valueCard}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
              >
                <div className={styles.valueIcon}>{val.icon}</div>
                <h3 className={styles.valueTitle}>{val.title}</h3>
                <p className={styles.valueDesc}>{val.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 4 : L'ÉQUIPE ── */}
      <section className={styles.teamSection}>
        <div className="container">
          <SectionHeader
            label="Les bâtisseurs"
            title="L'Équipe"
            subtitle="Des développeurs passionnés par la tech africaine et l'innovation sociale."
          />

          <div className={styles.teamGrid}>
            {team.map((member, i) => (
              <motion.div
                key={member.name}
                className={styles.teamCard}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                variants={fadeUp}
              >
                <div className={styles.teamAvatarWrapper}>
                  <img
                    src={`https://api.dicebear.com/6.x/initials/svg?seed=${member.seed}&backgroundColor=1A6EFA&textColor=ffffff&fontSize=36`}
                    alt={`Avatar de ${member.name}`}
                    className={styles.teamAvatar}
                  />
                </div>
                <h3 className={styles.teamName}>{member.name}</h3>
                <p className={styles.teamRole}>{member.role}</p>
                <a
                  href={member.linkedin}
                  className={styles.teamLinkedin}
                  aria-label={`LinkedIn de ${member.name}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Linkedin size={18} />
                  LinkedIn
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 5 : CTA FINAL ── */}
      <section className={styles.ctaSection}>
        <div className="container">
          <motion.div
            className={styles.ctaBox}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className={styles.ctaGlow} />
            <span className={styles.ctaLabel}>🚀 Prêt à vous lancer ?</span>
            <h2 className={styles.ctaTitle}>Rejoindre l'aventure Nexora</h2>
            <p className={styles.ctaSubtitle}>
              Que vous soyez porteur de projet ou investisseur, votre place est ici.
            </p>
            <div className={styles.ctaActions}>
              <Button as={Link} to="/inscription" size="lg" rightIcon={<ArrowRight size={20} />}>
                Soumettre mon projet
              </Button>
              <Button as={Link} to="/inscription" size="lg" variant="outline">
                Investir maintenant
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerInner}>
            <Link to="/" className={styles.footerLogo}>
              <Rocket size={20} /> NEXORA
            </Link>
            <p className={styles.footerCopy}>
              © {new Date().getFullYear()} Nexora Platform. Tous droits réservés.
            </p>
            <div className={styles.footerLinks}>
              <Link to="/projets">Projets</Link>
              <Link to="/aide">FAQ</Link>
              <Link to="/connexion">Connexion</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default APropos;
