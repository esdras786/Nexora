import { Link } from "react-router-dom";
import { Rocket } from "lucide-react";
import styles from "../../pages/public/Landing.module.css";

const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className="container">
        <div className={styles.footerGrid}>
          <div className={styles.footerColInfo}>
            <Link to="/" className={styles.footerLogo}>
              <Rocket size={24} /> NEXORA
            </Link>
            <p className={styles.footerTagline}>
              La plateforme de crowdfunding direct pour les startups tech de
              l'Afrique francophone.
            </p>
          </div>
          <div className={styles.footerCol}>
            <h4 className={styles.footerTitle}>Plateforme</h4>
            <Link to="/projets">Projets</Link>
            <Link to="/a-propos">À propos</Link>
            <Link to="/aide">Aide</Link>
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
          <p>
            &copy; {new Date().getFullYear()} Nexora Platform. Tous droits
            réservés.
          </p>
          <div className={styles.socials}>
            <div className={styles.socialIcon}>IN</div>
            <div className={styles.socialIcon}>TW</div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
