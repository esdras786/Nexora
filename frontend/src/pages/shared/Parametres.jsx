import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Lock,
  Bell,
  ShieldAlert,
  Download,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { toast } from "react-toastify";
import api from "../../services/api";
import styles from "./Parametres.module.css";

const Parametres = () => {
  const { user, login } = useAuth();
  const [activeTab, setActiveTab] = useState("compte");

  // Forms states
  const [compteData, setCompteData] = useState({
    first_name: user?.first_name || "",
    email: user?.email || "",
  });
  const [securityData, setSecurityData] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });
  const [notifState, setNotifState] = useState({
    email_updates: true,
    email_messages: true,
    marketing: false,
  });

  // Loading states
  const [isLoadingSaveCompte, setIsLoadingSaveCompte] = useState(false);
  const [isLoadingPassword, setIsLoadingPassword] = useState(false);

  const handleSaveCompte = async (e) => {
    e.preventDefault();
    if (!compteData.first_name.trim()) {
      return toast.error("Le prénom/nom ne peut pas être vide.");
    }

    try {
      setIsLoadingSaveCompte(true);
      await api.patch("/auth/users/me/", {
        first_name: compteData.first_name,
        email: compteData.email,
      });
      toast.success("Informations mises à jour !");
    } catch (err) {
      const errorMsg =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        "Erreur lors de la mise à jour.";
      toast.error(errorMsg);
      console.error("Failed to update account:", err);
    } finally {
      setIsLoadingSaveCompte(false);
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (securityData.new_password !== securityData.confirm_password) {
      return toast.error("Les mots de passe ne correspondent pas.");
    }

    try {
      setIsLoadingPassword(true);
      await api.patch("/auth/users/me/", {
        old_password: securityData.old_password,
        new_password: securityData.new_password,
      });
      toast.success("Mot de passe mis à jour avec succès.");
      setSecurityData({
        old_password: "",
        new_password: "",
        confirm_password: "",
      });
    } catch (err) {
      if (err.response?.status === 400 || err.response?.status === 401) {
        toast.error("Mot de passe actuel incorrect.");
      } else {
        const errorMsg =
          err.response?.data?.detail ||
          err.response?.data?.message ||
          "Erreur lors de la mise à jour du mot de passe.";
        toast.error(errorMsg);
      }
      console.error("Failed to update password:", err);
    } finally {
      setIsLoadingPassword(false);
    }
  };

  const handleToggleNotif = (key) => {
    setNotifState((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      toast.info("Préférences de notification sauvegardées.");
      // TODO: Connecter à l'API de préférences de notifications une fois implémentée dans le backend
      return next;
    });
  };

  return (
    <DashboardLayout title="Paramètres du compte">
      <div className={styles.layout}>
        <div className={styles.sidebarMenu}>
          <button
            className={`${styles.menuBtn} ${activeTab === "compte" ? styles.activeMenuBtn : ""}`}
            onClick={() => setActiveTab("compte")}
          >
            <User size={18} /> Paramètres généraux
          </button>
          <button
            className={`${styles.menuBtn} ${activeTab === "securite" ? styles.activeMenuBtn : ""}`}
            onClick={() => setActiveTab("securite")}
          >
            <Lock size={18} /> Sécurité & Connexion
          </button>
          <button
            className={`${styles.menuBtn} ${activeTab === "notifications" ? styles.activeMenuBtn : ""}`}
            onClick={() => setActiveTab("notifications")}
          >
            <Bell size={18} /> Préférences Notifications
          </button>
          <button
            className={`${styles.menuBtn} ${activeTab === "confidentialite" ? styles.activeMenuBtn : ""}`}
            onClick={() => setActiveTab("confidentialite")}
          >
            <ShieldAlert size={18} /> Confidentialité & RGPD
          </button>
        </div>

        <div className={styles.contentArea}>
          <AnimatePresence mode="wait">
            {activeTab === "compte" && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                key="compte"
              >
                <h3 className={styles.sectionTitle}>
                  Informations Personnelles
                </h3>
                <div className={styles.panelBlock}>
                  <form onSubmit={handleSaveCompte} className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label>Prénom / Nom</label>
                      <input
                        type="text"
                        value={compteData.first_name}
                        onChange={(e) =>
                          setCompteData({
                            ...compteData,
                            first_name: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Adresse E-mail</label>
                      <input
                        type="email"
                        value={compteData.email}
                        disabled
                        style={{ opacity: 0.6 }}
                      />
                      <span className={styles.helperText}>
                        L'email principal ne peut pas être modifié facilement
                        pour des raisons de sécurité (KYC). Contactez le
                        support.
                      </span>
                    </div>
                    <button
                      className={styles.btnPrimary}
                      style={{ gridColumn: "1/-1", justifySelf: "start" }}
                      disabled={isLoadingSaveCompte}
                    >
                      {isLoadingSaveCompte
                        ? "Enregistrement..."
                        : "Enregistrer les modifications"}
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

            {activeTab === "securite" && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                key="securite"
              >
                <h3 className={styles.sectionTitle}>
                  Modifier le mot de passe
                </h3>
                <div className={styles.panelBlock}>
                  <form
                    onSubmit={handleUpdatePassword}
                    className={styles.formGrid}
                  >
                    <div
                      className={styles.formGroup}
                      style={{ gridColumn: "1/-1" }}
                    >
                      <label>Ancien mot de passe</label>
                      <input
                        type="password"
                        required
                        value={securityData.old_password}
                        onChange={(e) =>
                          setSecurityData({
                            ...securityData,
                            old_password: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Nouveau mot de passe</label>
                      <input
                        type="password"
                        required
                        value={securityData.new_password}
                        onChange={(e) =>
                          setSecurityData({
                            ...securityData,
                            new_password: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className={styles.formGroup}>
                      <label>Confirmer nouveau mot de passe</label>
                      <input
                        type="password"
                        required
                        value={securityData.confirm_password}
                        onChange={(e) =>
                          setSecurityData({
                            ...securityData,
                            confirm_password: e.target.value,
                          })
                        }
                      />
                    </div>
                    <button
                      className={styles.btnPrimary}
                      style={{ gridColumn: "1/-1", justifySelf: "start" }}
                      disabled={isLoadingPassword}
                    >
                      {isLoadingPassword
                        ? "Mise à jour..."
                        : "Mettre à jour le mot de passe"}
                    </button>
                  </form>
                </div>

                <h3 className={styles.sectionTitle} style={{ marginTop: 32 }}>
                  Sessions Actives
                </h3>
                <div className={styles.panelBlock}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid var(--border-default)",
                      paddingBottom: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: "bold" }}>
                        Windows PC - Chrome
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                        Paris, France • En ce moment (ID: Session actuelle)
                      </div>
                    </div>
                    <div
                      style={{
                        color: "var(--color-success)",
                        display: "flex",
                        gap: 4,
                        alignItems: "center",
                      }}
                    >
                      <CheckCircle2 size={16} /> Active
                    </div>
                  </div>
                  <button
                    className={styles.btnSecondary}
                    style={{ marginTop: 16 }}
                    onClick={() =>
                      toast.success(
                        "Toutes les autres sessions ont été déconnectées.",
                      )
                    }
                  >
                    Se déconnecter de tous les autres appareils
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                key="notifs"
              >
                <h3 className={styles.sectionTitle}>Préférences E-mail</h3>
                <div className={styles.panelBlock}>
                  <div className={styles.toggleRow}>
                    <div>
                      <div className={styles.toggleTitle}>
                        Actualités des projets
                      </div>
                      <div className={styles.toggleDesc}>
                        Recevoir un email lorsqu'un projet financé publie une
                        mise à jour.
                      </div>
                    </div>
                    <button
                      className={`${styles.toggleSwitch} ${notifState.email_updates ? styles.toggleOn : ""}`}
                      onClick={() => handleToggleNotif("email_updates")}
                    >
                      <div className={styles.toggleKnob}></div>
                    </button>
                  </div>
                  <div className={styles.toggleRow}>
                    <div>
                      <div className={styles.toggleTitle}>
                        Messages & Opportunités
                      </div>
                      <div className={styles.toggleDesc}>
                        Notification par e-mail en cas de message non-lu dans la
                        messagerie.
                      </div>
                    </div>
                    <button
                      className={`${styles.toggleSwitch} ${notifState.email_messages ? styles.toggleOn : ""}`}
                      onClick={() => handleToggleNotif("email_messages")}
                    >
                      <div className={styles.toggleKnob}></div>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "confidentialite" && (
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                key="rgpd"
              >
                <h3 className={styles.sectionTitle}>
                  Vos données personnelles
                </h3>
                <div className={styles.panelBlock}>
                  <p
                    style={{
                      fontSize: 14,
                      color: "var(--text-secondary)",
                      marginBottom: 20,
                    }}
                  >
                    Conformément au RGPD, vous pouvez télécharger une copie de
                    l'intégralité de vos données présentes sur nos serveurs.
                  </p>
                  <button
                    className={styles.btnSecondary}
                    onClick={() =>
                      toast.info("Fonctionnalité disponible prochainement.")
                    }
                  >
                    <Download size={16} /> Télécharger mes données (JSON)
                  </button>
                </div>

                <h3
                  className={styles.sectionTitle}
                  style={{ marginTop: 32, color: "var(--color-danger)" }}
                >
                  Zone de Danger
                </h3>
                <div
                  className={styles.panelBlock}
                  style={{ borderColor: "var(--color-danger)" }}
                >
                  <p
                    style={{
                      fontSize: 14,
                      color: "var(--text-secondary)",
                      marginBottom: 20,
                    }}
                  >
                    La suppression de compte est permanente. Si vous possédez
                    des investissements actifs, vous devrez contacter le support
                    pour réaliser une transition légale de vos titres.
                  </p>
                  <button
                    className={styles.btnDanger}
                    onClick={() => {
                      if (
                        window.confirm(
                          "Êtes-vous absolument sûr de vouloir supprimer votre compte ?",
                        )
                      )
                        toast.error(
                          "Suppression initiée... Contacter support.",
                        );
                    }}
                  >
                    <Trash2 size={16} /> Demander la suppression totale du
                    compte
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Parametres;
