import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Rocket, LogOut, User, ChevronDown, LayoutDashboard } from 'lucide-react';
import Button from '../ui/Button';
import { useAuth } from '../../context/AuthContext';
import styles from './Navbar.module.css';

// Petit mapping rôle → label affiché + chemin du dashboard
const ROLE_CONFIG = {
  porteur: {
    label: 'Porteur',
    dashboardPath: '/dashboard-porteur',
    color: 'var(--color-primary)',
  },
  investisseur: {
    label: 'Investisseur',
    dashboardPath: '/dashboard-investisseur',
    color: '#22c55e',
  },
  admin: {
    label: 'Admin',
    dashboardPath: '/admin',
    color: '#f97316',
  },
};

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const roleConfig = ROLE_CONFIG[user?.role] || null;

  // Fermer le menu utilisateur si on clique ailleurs
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleLogout = async () => {
    await logout();
    setUserMenuOpen(false);
    setMobileMenuOpen(false);
    navigate('/connexion');
  };

  // ── Section droite : connecté ──────────────────────────────────────────────
  const AuthenticatedActions = () => (
    <div className={styles.desktopActions} ref={userMenuRef} style={{ position: 'relative' }}>
      {/* Bouton principal avec avatar initiale + nom + badge rôle */}
      <button
        className={styles.userTrigger}
        onClick={() => setUserMenuOpen((v) => !v)}
        aria-label="Menu utilisateur"
      >
        {/* Avatar */}
        <div className={styles.navAvatar} style={{ borderColor: roleConfig?.color }}>
          {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
        </div>

        {/* Infos texte */}
        <div className={styles.navUserInfo}>
          <span className={styles.navUserName}>
            {user?.first_name} {user?.last_name}
          </span>
          <span className={styles.navUserRole} style={{ color: roleConfig?.color }}>
            {roleConfig?.label || user?.role}
          </span>
        </div>

        <ChevronDown
          size={16}
          className={`${styles.chevron} ${userMenuOpen ? styles.chevronOpen : ''}`}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {userMenuOpen && (
          <motion.div
            className={styles.userDropdown}
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
          >
            {/* En-tête du dropdown */}
            <div className={styles.dropdownHeader}>
              <p className={styles.dropdownEmail}>{user?.email}</p>
              <span className={styles.dropdownRoleBadge} style={{ background: roleConfig?.color + '22', color: roleConfig?.color }}>
                Espace {roleConfig?.label}
              </span>
            </div>

            <div className={styles.dropdownDivider} />

            {/* Lien Dashboard */}
            {roleConfig && (
              <Link
                to={roleConfig.dashboardPath}
                className={styles.dropdownItem}
                onClick={() => setUserMenuOpen(false)}
              >
                <LayoutDashboard size={16} />
                Mon Dashboard
              </Link>
            )}

            {/* Lien Profil (pas pour l'admin) */}
            {user?.role !== 'admin' && (
              <Link
                to="/profil"
                className={styles.dropdownItem}
                onClick={() => setUserMenuOpen(false)}
              >
                <User size={16} />
                Mon Profil
              </Link>
            )}

            <div className={styles.dropdownDivider} />

            {/* Déconnexion */}
            <button className={`${styles.dropdownItem} ${styles.dropdownLogout}`} onClick={handleLogout}>
              <LogOut size={16} />
              Se déconnecter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  // ── Section droite : non connecté ─────────────────────────────────────────
  const GuestActions = () => (
    <div className={styles.desktopActions}>
      <Button as={Link} to="/connexion" variant="ghost">
        Connexion
      </Button>
      <Button as={Link} to="/inscription">
        Commencer
      </Button>
    </div>
  );

  return (
    <motion.header
      className={`${styles.header} ${isScrolled ? styles.scrolled : ''}`}
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
    >
      <div className={`container ${styles.navContainer}`}>
        {/* LOGO */}
        <Link to="/" className={styles.logo}>
          <Rocket size={28} className={styles.logoIcon} />
          <span>NEXORA</span>
        </Link>

        {/* DESKTOP LINKS */}
        <nav className={styles.desktopNav}>
          <Link to="/projets" className={styles.navLink}>Explorer les projets</Link>
          <Link to="/a-propos" className={styles.navLink}>À propos</Link>
          <Link to="/aide" className={styles.navLink}>FAQ</Link>
        </nav>

        {/* DESKTOP ACTIONS — conditionnel */}
        {isAuthenticated ? <AuthenticatedActions /> : <GuestActions />}

        {/* MOBILE TOGGLE */}
        <button className={styles.mobileToggle} onClick={toggleMenu} aria-label="Menu">
          {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            className={styles.mobileMenu}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className={styles.mobileNavLinks}>
              <Link to="/projets" className={styles.mobileLink} onClick={toggleMenu}>Explorer les projets</Link>
              <Link to="/a-propos" className={styles.mobileLink} onClick={toggleMenu}>À propos</Link>
              <Link to="/aide" className={styles.mobileLink} onClick={toggleMenu}>FAQ</Link>

              <div className={styles.mobileActions}>
                {isAuthenticated ? (
                  <>
                    {/* Infos utilisateur mobile */}
                    <div className={styles.mobileUserInfo}>
                      <div className={styles.navAvatar} style={{ borderColor: roleConfig?.color }}>
                        {user?.first_name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div className={styles.navUserName}>{user?.first_name} {user?.last_name}</div>
                        <div className={styles.navUserRole} style={{ color: roleConfig?.color }}>
                          {roleConfig?.label || user?.role}
                        </div>
                      </div>
                    </div>

                    {roleConfig && (
                      <Button as={Link} to={roleConfig.dashboardPath} variant="outline" fullWidth onClick={toggleMenu}>
                        <LayoutDashboard size={16} /> Mon Dashboard
                      </Button>
                    )}
                    <Button variant="ghost" fullWidth onClick={handleLogout}>
                      <LogOut size={16} /> Se déconnecter
                    </Button>
                  </>
                ) : (
                  <>
                    <Button as={Link} to="/connexion" variant="outline" fullWidth onClick={toggleMenu}>
                      Connexion
                    </Button>
                    <Button as={Link} to="/inscription" fullWidth onClick={toggleMenu}>
                      Commencer
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};

export default Navbar;
