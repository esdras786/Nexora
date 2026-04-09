import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Loader2 } from "lucide-react";

// --- Lazy Load Pages ---
// Auth
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const VerifyEmail = lazy(() => import("../pages/auth/VerifyEmail"));

// Public pages with complex UX
const FAQ = lazy(() => import("../pages/public/FAQ"));
const APropos = lazy(() => import("../pages/public/APropos"));
const PageLegale = lazy(() => import("../pages/public/PageLegale"));

// Public
const Landing = lazy(() => import("../pages/public/Landing"));
const Catalogue = lazy(() => import("../pages/public/Catalogue"));
const DetailProjet = lazy(() => import("../pages/public/DetailProjet"));
const InvestmentSuccess = lazy(
  () => import("../pages/public/InvestmentSuccess"),
);
const InvestmentCancel = lazy(() => import("../pages/public/InvestmentCancel"));

// Dashboards
const DashboardPorteur = lazy(
  () => import("../pages/porteur/DashboardPorteur"),
);
const MesProjets = lazy(() => import("../pages/porteur/MesProjets"));
const CreerProjet = lazy(() => import("../pages/porteur/CreerProjet"));
const DashboardInvestisseur = lazy(
  () => import("../pages/investisseur/DashboardInvestisseur"),
);
const Portfolio = lazy(() => import("../pages/investisseur/Portfolio"));
const MesFavoris = lazy(() => import("../pages/investisseur/MesFavoris"));
const DashboardAdmin = lazy(() => import("../pages/admin/DashboardAdmin"));
const GestionProjets = lazy(() => import("../pages/admin/GestionProjets"));
const GestionUtilisateurs = lazy(
  () => import("../pages/admin/GestionUtilisateurs"),
);
const GestionTransactions = lazy(
  () => import("../pages/admin/GestionTransactions"),
);

// Shared
const Messagerie = lazy(() => import("../pages/shared/Messagerie"));
const Profil = lazy(() => import("../pages/shared/Profil"));
const Parametres = lazy(() => import("../pages/shared/Parametres"));
const ProfilInvestisseur = lazy(
  () => import("../pages/investisseur/ProfilInvestisseur"),
);

// Placeholder setup pour les autres pages
const Placeholder = lazy(() => import("../components/shared/Placeholder"));

// Composant Spinner de repli
const PageLoader = () => (
  <div
    style={{
      height: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--bg-primary)",
    }}
  >
    <Loader2 size={40} className="animate-spin" color="var(--color-primary)" />
  </div>
);

/**
 * HOC pour protéger les routes
 * @param {Array} allowedRoles - ex: ['porteur', 'investisseur', 'admin']
 */
const PrivateRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <Navigate to="/connexion" replace />;
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    // L'utilisateur n'a pas le bon rôle
    return <Navigate to="/" replace />;
  }

  return children;
};

const AppRouter = () => {
  return (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* --- Routes Publiques --- */}
          <Route path="/" element={<Landing />} />
          <Route path="/projets" element={<Catalogue />} />
          <Route path="/projets/:id" element={<DetailProjet />} />
          <Route
            path="/investissement/succes"
            element={<InvestmentSuccess />}
          />
          <Route path="/investissement/cancel" element={<InvestmentCancel />} />
          <Route path="/aide" element={<FAQ />} />
          <Route path="/a-propos" element={<APropos />} />

          {/* --- Routes Légales --- */}
          <Route path="/cgu" element={<PageLegale type="cgu" />} />
          <Route
            path="/confidentialite"
            element={<PageLegale type="confidentialite" />}
          />
          <Route
            path="/mentions-legales"
            element={<PageLegale type="mentions-legales" />}
          />
          <Route
            path="/guide-investisseur"
            element={<PageLegale type="guide-investisseur" />}
          />
          <Route path="/fiscalite" element={<PageLegale type="fiscalite" />} />

          {/* --- Routes Auth --- */}
          <Route path="/connexion" element={<Login />} />
          <Route path="/inscription" element={<Register />} />
          <Route path="/mot-de-passe-oublie" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/verify-email/:token" element={<VerifyEmail />} />

          {/* --- Routes Protégées : Porteur --- */}
          <Route
            path="/dashboard-porteur"
            element={
              <PrivateRoute allowedRoles={["porteur"]}>
                <DashboardPorteur />
              </PrivateRoute>
            }
          />
          <Route
            path="/mes-projets"
            element={
              <PrivateRoute allowedRoles={["porteur"]}>
                <MesProjets />
              </PrivateRoute>
            }
          />
          <Route
            path="/creer-projet"
            element={
              <PrivateRoute allowedRoles={["porteur"]}>
                <CreerProjet />
              </PrivateRoute>
            }
          />

          {/* --- Routes Protégées : Investisseur --- */}
          <Route
            path="/dashboard-investisseur"
            element={
              <PrivateRoute allowedRoles={["investisseur"]}>
                <DashboardInvestisseur />
              </PrivateRoute>
            }
          />
          <Route
            path="/portfolio"
            element={
              <PrivateRoute allowedRoles={["investisseur"]}>
                <Portfolio />
              </PrivateRoute>
            }
          />
          <Route
            path="/mes-favoris"
            element={
              <PrivateRoute allowedRoles={["investisseur"]}>
                <MesFavoris />
              </PrivateRoute>
            }
          />

          <Route
            path="/profil/:id"
            element={
              <PrivateRoute allowedRoles={["porteur", "investisseur"]}>
                <ProfilInvestisseur />
              </PrivateRoute>
            }
          />

          {/* --- Routes Protégées : Partagées --- */}
          <Route
            path="/messages"
            element={
              <PrivateRoute allowedRoles={["porteur", "investisseur"]}>
                <Messagerie />
              </PrivateRoute>
            }
          />
          <Route
            path="/profil"
            element={
              <PrivateRoute allowedRoles={["porteur", "investisseur"]}>
                <Profil />
              </PrivateRoute>
            }
          />
          <Route
            path="/parametres"
            element={
              <PrivateRoute allowedRoles={["porteur", "investisseur", "admin"]}>
                <Parametres />
              </PrivateRoute>
            }
          />

          {/* --- Routes Protégées : Admin --- */}
          <Route
            path="/admin"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <DashboardAdmin />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/projets"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <GestionProjets />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/utilisateurs"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <GestionUtilisateurs />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/transactions"
            element={
              <PrivateRoute allowedRoles={["admin"]}>
                <GestionTransactions />
              </PrivateRoute>
            }
          />

          {/* Catch-all 404 */}
          <Route
            path="*"
            element={<Placeholder title="404 - Page non trouvée" />}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
};

export default AppRouter;
