import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  Globe,
  Edit2,
  ShieldCheck,
  MapPin,
  Linkedin,
  Briefcase,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Badge from "../../components/ui/Badge";
import { toast } from "react-toastify";
import api from "../../services/api";
import styles from "./Profil.module.css"; // Optional generic styles

const Profil = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState("infos");
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [formData, setFormData] = useState({
    first_name: user?.first_name || "",
    last_name: user?.last_name || "",
    bio: user?.bio || "Aucune biographie renseignée.",
  });
  const [activityData, setActivityData] = useState([]);
  const [isLoadingActivity, setIsLoadingActivity] = useState(false);
  const [portfolioData, setPortfolioData] = useState([]);
  const [isLoadingPortfolio, setIsLoadingPortfolio] = useState(false);

  // Load activity data when tab changes
  useEffect(() => {
    if (activeTab === "activite") {
      loadActivityData();
    }
  }, [activeTab]);

  // Load portfolio data when tab changes
  useEffect(() => {
    if (
      activeTab ===
      (user?.role === "investisseur" ? "portfolio" : "mes-projets")
    ) {
      loadPortfolioData();
    }
  }, [activeTab, user?.role]);

  const loadActivityData = async () => {
    try {
      setIsLoadingActivity(true);
      if (user?.role === "porteur") {
        // Load recent projects for porteur
        const res = await api.get("/projects/?owner=me&limit=3");
        setActivityData(
          Array.isArray(res.data) ? res.data : res.data?.results || [],
        );
      } else {
        // Load recent investments for investisseur
        const res = await api.get("/investments/?limit=3");
        setActivityData(
          Array.isArray(res.data) ? res.data : res.data?.results || [],
        );
      }
    } catch (err) {
      console.error("Failed to load activity:", err);
      setActivityData([]);
    } finally {
      setIsLoadingActivity(false);
    }
  };

  const loadPortfolioData = async () => {
    try {
      setIsLoadingPortfolio(true);
      if (user?.role === "investisseur") {
        // Load investisseur portfolio
        const res = await api.get("/investments/");
        setPortfolioData(
          Array.isArray(res.data) ? res.data : res.data?.results || [],
        );
      } else {
        // Load porteur projects
        const res = await api.get("/projects/?owner=me");
        setPortfolioData(
          Array.isArray(res.data) ? res.data : res.data?.results || [],
        );
      }
    } catch (err) {
      console.error("Failed to load portfolio:", err);
      setPortfolioData([]);
    } finally {
      setIsLoadingPortfolio(false);
    }
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await api.patch("/auth/users/me/", formData);
      // Refresh user data from backend
      await refreshUser();
      toast.success("Profil mis à jour !");
      setIsEditing(false);
    } catch (e) {
      const errorMsg =
        e.response?.data?.detail || "Erreur lors de la mise à jour";
      toast.error(errorMsg);
      console.error("Failed to save profile:", e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fm = new FormData();
    fm.append("file", file);
    try {
      setIsUploadingAvatar(true);
      await api.post("/auth/users/me/avatar/", fm);
      // Refresh user to update avatar
      await refreshUser();
      toast.success("Avatar mis à jour");
    } catch (e) {
      const errorMsg = e.response?.data?.detail || "Upload échoué";
      toast.error(errorMsg);
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Get KYC badge color and label
  const getKycBadge = () => {
    const status = user?.kyc_status || "pending";
    switch (status) {
      case "approved":
        return { label: "KYC Vérifié ✓", color: "success" };
      case "pending":
        return { label: "Vérification KYC en attente", color: "warning" };
      case "rejected":
        return { label: "KYC Refusé — Contactez le support", color: "danger" };
      default:
        return { label: "Statut KYC inconnu", color: "secondary" };
    }
  };

  return (
    <DashboardLayout title="Mon Profil Public">
      <div className={styles.heroSection}>
        <div className={styles.heroGradient}></div>
        <div className={styles.profileHeader}>
          <div className={styles.avatarContainer}>
            <img
              src={`https://api.dicebear.com/6.x/initials/svg?seed=${user?.first_name} ${user?.last_name}`}
              alt="Avatar"
              className={styles.avatarImg}
            />
            <label className={styles.avatarEditWrapper}>
              <Edit2 size={14} className={styles.avatarEditIcon} />
              <input
                type="file"
                accept="image/*"
                style={{ display: "none" }}
                onChange={handleAvatarUpload}
              />
            </label>
          </div>
          <div className={styles.profileMeta}>
            <h2 className={styles.profileName}>
              {user?.first_name || "Utilisateur"} {user?.last_name || ""}
            </h2>
            <div className={styles.profileRole}>
              <Briefcase size={16} />{" "}
              {user?.role === "porteur" ? "Porteur de Projet" : "Investisseur"}
            </div>
            <div className={styles.badgesWrapper}>
              <Badge type={getKycBadge().color} value={getKycBadge().label} />
            </div>
          </div>
        </div>
      </div>

      <div className={styles.tabsContainer}>
        <button
          className={`${styles.tabBtn} ${activeTab === "infos" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("infos")}
        >
          Informations
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === "activite" ? styles.activeTab : ""}`}
          onClick={() => setActiveTab("activite")}
        >
          Activité Récente
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === (user?.role === "investisseur" ? "portfolio" : "mes-projets") ? styles.activeTab : ""}`}
          onClick={() =>
            setActiveTab(
              user?.role === "investisseur" ? "portfolio" : "mes-projets",
            )
          }
        >
          {user?.role === "investisseur" ? "Mon Portfolio" : "Mes Projets"}
        </button>
      </div>

      <div className={styles.contentArea}>
        {activeTab === "infos" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key="infos"
            className={styles.infoCard}
          >
            <div className={styles.cardHeader}>
              <h3>À propos de moi</h3>
              <button
                className={styles.editBtn}
                onClick={() => (isEditing ? handleSave() : setIsEditing(true))}
                disabled={isSaving}
              >
                {isSaving ? (
                  <>
                    <Loader2
                      size={14}
                      style={{ animation: "spin 1s linear infinite" }}
                    />{" "}
                    Enregistrement...
                  </>
                ) : isEditing ? (
                  "Sauvegarder"
                ) : (
                  <>
                    <Edit2 size={14} /> Éditer
                  </>
                )}
              </button>
            </div>

            <div className={styles.infoGrid}>
              <div className={styles.infoColMain}>
                <h4 className={styles.infoSubtitle}>Biographie</h4>
                {isEditing ? (
                  <textarea
                    className={styles.editInputArea}
                    rows="4"
                    value={formData.bio}
                    onChange={(e) =>
                      setFormData({ ...formData, bio: e.target.value })
                    }
                  />
                ) : (
                  <p className={styles.bioText}>{formData.bio}</p>
                )}
              </div>

              <div className={styles.infoColSide}>
                <div className={styles.contactItem}>
                  <Mail size={16} className={styles.contactIcon} />
                  <span>{user?.email}</span>
                </div>
                <div className={styles.contactItem}>
                  <MapPin size={16} className={styles.contactIcon} />
                  <span>Paris, France</span>
                </div>
                <div className={styles.contactItem}>
                  <Linkedin size={16} className={styles.contactIcon} />
                  <a href="#" className={styles.linkText}>
                    Profil LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "projets" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key="projets"
          >
            {user?.role === "porteur" ? (
              <div className={styles.emptyState}>
                Vos projets en ligne s'afficheront ici publiquement.
              </div>
            ) : (
              <div className={styles.emptyState}>
                Votre portefeuille investi public s'affichera ici.
              </div>
            )}
          </motion.div>
        )}

        {activeTab === "activite" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key="activite"
          >
            {isLoadingActivity ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <Loader2
                  size={32}
                  style={{
                    animation: "spin 1s linear infinite",
                    margin: "0 auto 16px",
                  }}
                />
                <p>Chargement de l'activité...</p>
              </div>
            ) : activityData.length === 0 ? (
              <div className={styles.emptyState}>
                {user?.role === "porteur"
                  ? "Aucun projet publié récemment."
                  : "Aucun investissement récent."}
              </div>
            ) : (
              <div className={styles.activityList}>
                {activityData.map((item, idx) => (
                  <div key={idx} className={styles.activityCard}>
                    <div className={styles.activityHeader}>
                      <h4 className={styles.activityTitle}>
                        {user?.role === "porteur"
                          ? item.title
                          : item.project?.title}
                      </h4>
                      <span className={styles.activityDate}>
                        {new Date(
                          item.created_at || item.published_at,
                        ).toLocaleDateString()}
                      </span>
                    </div>
                    <div className={styles.activityBody}>
                      <p>
                        {user?.role === "porteur"
                          ? `Statut: ${item.status}`
                          : `Montant: ${item.amount?.toLocaleString()} €`}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {activeTab ===
          (user?.role === "investisseur" ? "portfolio" : "mes-projets") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            key={user?.role === "investisseur" ? "portfolio" : "mes-projets"}
          >
            {isLoadingPortfolio ? (
              <div style={{ textAlign: "center", padding: "40px" }}>
                <Loader2
                  size={32}
                  style={{
                    animation: "spin 1s linear infinite",
                    margin: "0 auto 16px",
                  }}
                />
                <p>Chargement...</p>
              </div>
            ) : portfolioData.length === 0 ? (
              <div className={styles.emptyState}>
                {user?.role === "investisseur"
                  ? "Aucun investissement dans votre portfolio."
                  : "Aucun projet publié."}
              </div>
            ) : (
              <div className={styles.portfolioTable}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>
                        {user?.role === "investisseur" ? "Projet" : "Titre"}
                      </th>
                      <th>
                        {user?.role === "investisseur"
                          ? "Montant Investi"
                          : "Statut"}
                      </th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {portfolioData.map((item, idx) => (
                      <tr key={idx}>
                        <td>
                          {user?.role === "investisseur"
                            ? item.project?.title
                            : item.title}
                        </td>
                        <td>
                          {user?.role === "investisseur"
                            ? `${item.amount?.toLocaleString()} €`
                            : item.status}
                        </td>
                        <td>
                          {new Date(
                            item.created_at || item.published_at,
                          ).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Profil;
