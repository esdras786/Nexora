import { useState } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  FolderKanban,
  PlusCircle,
  MessageSquare,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  Rocket,
  PieChart,
  Users,
  Heart,
  CreditCard,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import NotificationDropdown from "./NotificationDropdown";
import styles from "./DashboardLayout.module.css";

const DashboardLayout = ({ children, title = "" }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const role = user?.role || "porteur";

  const menuItems = {
    porteur: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard size={20} />,
        path: "/dashboard-porteur",
      },
      {
        name: "Mes Projets",
        icon: <FolderKanban size={20} />,
        path: "/mes-projets",
      },
      {
        name: "Créer un Projet",
        icon: <PlusCircle size={20} />,
        path: "/creer-projet",
      },
      {
        name: "Messages",
        icon: <MessageSquare size={20} />,
        path: "/messages",
      },
      { name: "Paramètres", icon: <Settings size={20} />, path: "/parametres" },
    ],
    investisseur: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard size={20} />,
        path: "/dashboard-investisseur",
      },
      {
        name: "Mon Portefeuille",
        icon: <PieChart size={20} />,
        path: "/portfolio",
      },
      { name: "Mes Favoris", icon: <Heart size={20} />, path: "/mes-favoris" },
      { name: "Explorer", icon: <Rocket size={20} />, path: "/projets" },
      {
        name: "Messages",
        icon: <MessageSquare size={20} />,
        path: "/messages",
      },
      { name: "Paramètres", icon: <Settings size={20} />, path: "/parametres" },
    ],
    admin: [
      {
        name: "Dashboard",
        icon: <LayoutDashboard size={20} />,
        path: "/admin",
      },
      {
        name: "Projets",
        icon: <FolderKanban size={20} />,
        path: "/admin/projets",
      },
      {
        name: "Utilisateurs",
        icon: <Users size={20} />,
        path: "/admin/utilisateurs",
      },
      {
        name: "Transactions",
        icon: <CreditCard size={20} />,
        path: "/admin/transactions",
      },
      {
        name: "Paramètres",
        icon: <Settings size={20} />,
        path: "/parametres",
      },
    ],
  };

  const currentMenu = menuItems[role] || menuItems.porteur;

  const handleLogout = async () => {
    await logout();
    navigate("/connexion");
  };

  const SidebarContent = () => (
    <>
      <div className={styles.sidebarHeader}>
        <Link to="/" className={styles.logo}>
          <Rocket size={24} className={styles.logoIcon} /> NEXORA
        </Link>
        <div className={styles.roleBadge}>
          Espace {role.charAt(0).toUpperCase() + role.slice(1)}
        </div>
      </div>

      <nav className={styles.navMenu}>
        {currentMenu.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ""}`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.sidebarFooter}>
        <div className={styles.userProfile}>
          <div className={styles.avatar}>
            {user?.first_name?.charAt(0) || "U"}
          </div>
          <div className={styles.userInfo}>
            <div className={styles.userName}>
              {user?.first_name} {user?.last_name}
            </div>
            <div className={styles.userEmail}>{user?.email}</div>
          </div>
        </div>
        <button
          className={styles.logoutBtn}
          onClick={handleLogout}
          title="Déconnexion"
        >
          <LogOut size={18} />
        </button>
      </div>
    </>
  );

  return (
    <div className={styles.dashboardContainer}>
      {/* SIDEBAR DESKTOP */}
      <aside className={styles.sidebarDesktop}>
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              className={styles.mobileOverlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              className={styles.sidebarMobile}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
            >
              <button
                className={styles.closeBtn}
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={24} />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT */}
      <div className={styles.mainWrapper}>
        {/* HEADER */}
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button
              className={styles.hamburger}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu size={24} />
            </button>
            <h1 className={styles.pageTitle}>{title}</h1>
          </div>

          <div className={styles.headerRight}>
            <NotificationDropdown />
          </div>
        </header>

        {/* CONTENT */}
        <main className={styles.contentArea}>{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;
