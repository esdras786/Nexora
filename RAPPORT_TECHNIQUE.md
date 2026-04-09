# 📋 Rapport Technique — Nexora Platform

> **Travail de Fin d'Études (TFE)**  
> Plateforme de Crowdfunding Full-Stack  
> Rédigé le : Avril 2026

---

## Table des matières

1. [Vue d'ensemble du projet](#1-vue-densemble-du-projet)
2. [Architecture technique](#2-architecture-technique)
3. [Choix technologiques et justifications](#3-choix-technologiques-et-justifications)
4. [Référentiel complet des endpoints API](#4-référentiel-complet-des-endpoints-api)
5. [Sécurité — Mesures implémentées](#5-sécurité--mesures-implémentées)
6. [Système de tests et couverture](#6-système-de-tests-et-couverture)
7. [Pipeline CI/CD](#7-pipeline-cicd)
8. [Difficultés rencontrées et solutions apportées](#8-difficultés-rencontrées-et-solutions-apportées)
9. [Perspectives d'amélioration V2.0](#9-perspectives-damélioration-v20)
10. [Conclusion](#10-conclusion)

---

## 1. Vue d'ensemble du projet

**Nexora** est une plateforme de crowdfunding (financement participatif) full-stack permettant à des porteurs de projets innovants de lever des fonds auprès d'investisseurs particuliers et professionnels. Elle offre :

- **Aux porteurs de projets** : Création, soumission et suivi en temps réel de campagnes de financement.
- **Aux investisseurs** : Exploration de projets, investissement sécurisé via Stripe, tableau de bord analytique de portefeuille.
- **Aux administrateurs** : File de modération, validation/rejet de projets, gestion des utilisateurs et vision globale des flux financiers.

### Périmètre fonctionnel couvert

| Module | Fonctionnalités |
|---|---|
| **Authentification** | Inscription, vérification email, connexion multi-rôles, refresh token HttpOnly, déconnexion avec blacklist, reset mot de passe sécurisé |
| **Projets** | CRUD complet, cycle de vie DRAFT → SUBMITTED → APPROVED/REJECTED, paliers d'investissement (Tiers), médias |
| **Investissements** | Session Stripe Checkout, webhook confirmé, historique, export CSV |
| **Messagerie** | Conversations temps réel via WebSocket (Django Channels), compteur de non-lus |
| **Notifications** | Système push-temps réel via WebSocket, marquage lu/non-lu, compteur |
| **Administration** | Dashboard KPI, file de modération, gestion utilisateurs, transactions globales |
| **Documentation API** | Swagger UI via drf-spectacular (OpenAPI 3.0) |

---

## 2. Architecture technique

### Vue globale

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Browser)                        │
│              React 18 + Vite + React Router v6                  │
└──────────────────────────┬──────────────────────────────────────┘
                           │ HTTPS / WSS
          ┌────────────────┴────────────────┐
          │         REST API (HTTP)          │        WebSocket
          ▼                                 ▼
┌──────────────────┐               ┌──────────────────┐
│  Django REST     │               │  Django Channels  │
│  Framework       │               │  (ASGI / Daphne)  │
│  (Gunicorn/WSGI) │               │                   │
└────────┬─────────┘               └────────┬──────────┘
         │                                  │
         ▼                                  ▼
┌──────────────────┐               ┌──────────────────┐
│   PostgreSQL     │               │      Redis        │
│   (Base de       │               │  (Channel Layer   │
│    données)      │               │   + Cache)        │
└──────────────────┘               └──────────────────┘
         │
         ▼
┌──────────────────┐    ┌──────────────────┐
│    Cloudinary    │    │      Stripe       │
│  (Stockage       │    │  (Paiements)      │
│    médias)       │    │                   │
└──────────────────┘    └──────────────────┘
```

### Structure des répertoires

```
nexora/
├── backend/                        # Django 5.x
│   ├── apps/
│   │   ├── authentication/         # Utilisateurs, JWT, sécurité
│   │   ├── projects/               # Projets, Tiers, Médias
│   │   ├── investments/            # Investissements, Transactions, Stripe
│   │   ├── messaging/              # Conversations, Messages (WebSocket)
│   │   ├── notifications/          # Notifications, Push temps réel
│   │   └── admin_panel/            # APIs admin exclusives
│   ├── nexora_backend/
│   │   ├── settings/
│   │   │   ├── base.py             # Configuration commune
│   │   │   ├── development.py      # Overrides dev (SQLite, email console)
│   │   │   └── production.py       # Overrides prod (PostgreSQL, HTTPS, etc.)
│   │   ├── asgi.py                 # Entrée ASGI + routage WebSocket
│   │   └── urls.py                 # Routes principales + Swagger
│   └── requirements.txt
│
└── frontend/                       # React 18 + Vite
    └── src/
        ├── components/             # Composants réutilisables (UI, Layout)
        ├── context/                # AuthContext (état global JWT)
        ├── hooks/                  # useSocket, usePorteurDashboard, etc.
        ├── pages/                  # Pages par rôle (auth/, public/, admin/)
        ├── router/                 # Routes protégées par rôle
        ├── services/               # Clients API (axios)
        ├── styles/                 # Variables CSS globales
        └── tests/                  # Vitest + React Testing Library
```

---

## 3. Choix technologiques et justifications

### Backend

| Technologie | Version | Justification |
|---|---|---|
| **Django** | 5.x | Framework mature, sécurisé par défaut (CSRF, XSS), ORM puissant, admin intégré, écosystème riche |
| **Django REST Framework** | 3.15+ | Standard de facto pour APIs REST en Python — sérialiseurs, vues génériques, throttling, filtres |
| **PostgreSQL** | 16+ | SGBD relationnel robuste, support JSON natif, scalable en production, compatible Railway/Supabase |
| **Django Channels** | 4.x | Extension officielle Django pour WebSocket via ASGI — intégration naturelle avec le projet Django existant |
| **channels_redis** | 4.x | Channel Layer basé sur Redis pour distribuer les messages WebSocket entre workers Daphne |
| **JWT RS256** | — | Algorithme asymétrique (clé publique/privée RSA 2048 bits) — plus sécurisé que HS256 car le secret ne quitte jamais le serveur |
| **Refresh Token HttpOnly Cookie** | — | Protection contre les attaques XSS — le refresh token n'est jamais accessible depuis JavaScript |
| **Stripe** | 10.x | Passerelle de paiement leader du marché, SDK Python officiel, support webhook avec signature HMAC |
| **Cloudinary** | — | CDN de médias managé — upload optimisé, transformation d'images à la volée, URL signées |
| **drf-spectacular** | 0.27+ | Génération automatique du schéma OpenAPI 3.0 — documentation interactive Swagger UI sans configuration manuelle |
| **Whitenoise** | 6.x | Servir les fichiers statiques directement depuis Django en production sans Nginx dédié |
| **Gunicorn + Daphne** | — | Gunicorn pour WSGI (API REST), Daphne pour ASGI (WebSocket) — Procfile Railway-ready |
| **Bandit** | — | Analyse statique de sécurité Python — scan automatique des vulnérabilités connues |

### Frontend

| Technologie | Version | Justification |
|---|---|---|
| **React** | 18+ | Librairie UI la plus populaire, composants fonctionnels + Hooks, excellent écosystème |
| **Vite** | 5.x | Bundler ultra-rapide (HMR < 50ms en dev), build optimisé pour production, support natif ES modules |
| **React Router** | v6 | Routing déclaratif, nested routes, `loader/action` data patterns, navigations protégées |
| **Axios** | — | Client HTTP avec intercepteurs pour l'injection automatique du Bearer token et refresh silencieux |
| **Vitest** | — | Framework de test natif Vite — configuration zéro, API identique à Jest, extrêmement rapide |
| **React Testing Library** | — | Tests centrés sur le comportement utilisateur (DOM queries) plutôt que sur les détails d'implémentation |
| **Recharts** | — | Bibliothèque de graphiques React composable — graphiques de levée de fonds, diversification portfolio |
| **CSS Modules** | — | Encapsulation du style par composant sans conflits de classes, pas de dépendance externe |

### Infrastructure

| Composant | Choix | Justification |
|---|---|---|
| **Frontend Hosting** | Vercel | Déploiement automatique via GitHub, CDN global, HTTPS natif, preview deployments par PR |
| **Backend Hosting** | Railway | Platform-as-a-Service Django-friendly, PostgreSQL managé, Redis managé, Procfile natif |
| **CI/CD** | GitHub Actions | Intégration native GitHub, matrice de tests, artefacts, déploiements conditionnels sur `main` |

---

## 4. Référentiel complet des endpoints API

> **Base URL :** `https://api.nexora.io`  
> **Format :** JSON  
> **Auth :** `Authorization: Bearer <access_token>` (sauf mention contraire)  
> **Documentation interactive :** `GET /api/docs/`

### 4.1 Authentification — `/api/v1/auth/`

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `POST` | `/register/` | ❌ Public | Inscription — crée un compte et envoie un email de vérification |
| `POST` | `/login/` | ❌ Public | Connexion — retourne `access_token`, pose le cookie `refresh_token` HttpOnly |
| `POST` | `/refresh/` | 🍪 Cookie | Rafraîchit le `access_token` depuis le cookie HttpOnly |
| `POST` | `/logout/` | ✅ JWT | Blacklist le refresh token et supprime le cookie |
| `GET` | `/verify-email/<token>/` | ❌ Public | Active le compte après clic sur le lien email |
| `POST` | `/forgot-password/` | ❌ Public | Envoie un email de réinitialisation (réponse neutre pour éviter l'énumération) |
| `PUT` | `/reset-password/` | ❌ Public | Réinitialise le mot de passe via le token reçu par email |
| `GET` | `/users/me/` | ✅ JWT | Retourne le profil complet de l'utilisateur connecté |
| `PATCH` | `/users/me/` | ✅ JWT | Met à jour le profil (bio, téléphone, localisation, etc.) |
| `GET` | `/users/<pk>/profile/` | ❌ Public | Profil public d'un utilisateur |
| `POST` | `/users/me/avatar/` | ✅ JWT | Upload et met à jour l'avatar (Cloudinary) |
| `GET` | `/dashboard/porteur/` | ✅ JWT (Porteur) | KPIs, projets, chart data pour le dashboard porteur |
| `GET` | `/dashboard/investisseur/` | ✅ JWT (Investisseur) | KPIs, portefeuille, diversification, transactions récentes |

### 4.2 Projets — `/api/v1/projects/`

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `GET` | `/` | ❌ Public | Liste les projets approuvés (filtres : secteur, statut, search) |
| `POST` | `/` | ✅ JWT (Porteur) | Crée un nouveau projet en statut `DRAFT` avec ses paliers |
| `GET` | `/<id>/` | ❌ Public | Détail d'un projet (paliers, progression, médias) |
| `PATCH` | `/<id>/update/` | ✅ JWT (Porteur propriétaire) | Met à jour les données du projet |
| `POST` | `/<id>/submit/` | ✅ JWT (Porteur propriétaire) | Soumet le projet à la modération admin |
| `GET` | `/<id>/updates/` | ❌ Public | Liste les mises à jour de campagne publiées |
| `POST` | `/<id>/updates/` | ✅ JWT (Porteur propriétaire) | Publie une mise à jour de campagne |
| `GET` | `/<id>/investors/` | ✅ JWT (Porteur propriétaire) | Liste les investisseurs du projet |
| `POST` | `/admin/<id>/status/` | ✅ JWT (Admin) | Approuve ou rejette un projet soumis |

### 4.3 Investissements — `/api/v1/investments/`

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `POST` | `/` | ✅ JWT (Investisseur) | Crée un investissement et initie une session Stripe Checkout |
| `GET` | `/my/` | ✅ JWT (Investisseur) | Liste le portefeuille d'investissements confirmés |
| `GET` | `/<pk>/` | ✅ JWT | Détail d'un investissement (propriétaire ou admin) |
| `POST` | `/webhook/stripe/` | ❌ Signature HMAC | Webhook Stripe — traite `checkout.session.completed` |
| `GET` | `/export-csv/` | ✅ JWT (Investisseur/Admin) | Exporte l'historique des transactions au format CSV |

### 4.4 Messagerie — `/api/v1/messages/`

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `GET` | `/conversations/` | ✅ JWT | Liste toutes les conversations de l'utilisateur avec aperçu du dernier message |
| `GET` | `/conversations/<id>/messages/` | ✅ JWT (Participant) | Récupère les messages d'une conversation (paginé) |
| `POST` | `/conversations/<id>/messages/` | ✅ JWT (Participant) | Envoie un message dans une conversation |
| `PATCH` | `/messages/mark-read/` | ✅ JWT | Marque des messages comme lus (`ids: []` ou `all: true`) |
| `GET` | `/unread-count/` | ✅ JWT | Compte total des messages non lus |

**WebSocket :** `wss://api.nexora.io/ws/chat/<conversation_id>/`
- Authentification via `?token=<access_token>` dans la query string
- Événements : `message`, `typing`, `read_receipt`

### 4.5 Notifications — `/api/v1/notifications/`

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `GET` | `/` | ✅ JWT | Liste les notifications (paramètre `limit`, défaut 20) |
| `PATCH` | `/mark-read/` | ✅ JWT | Marque des notifications comme lues (`ids: []` ou `all: true`) |
| `GET` | `/unread-count/` | ✅ JWT | Retourne le nombre de notifications non lues |

**WebSocket :** `wss://api.nexora.io/ws/notifications/`
- Push automatique lors de : investissement confirmé, projet approuvé/rejeté, nouveau message, etc.

### 4.6 Administration — `/api/v1/admin-panel/`

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `GET` | `/stats/` | ✅ JWT (Admin) | KPIs globaux : utilisateurs, projets, volume financier, croissance |
| `GET` | `/projects/queue/` | ✅ JWT (Admin) | File de modération — projets en statut `SUBMITTED` ou `UNDER_REVIEW` |
| `POST` | `/projects/<pk>/status/` | ✅ JWT (Admin) | Change le statut d'un projet (approve/reject/suspend) |
| `GET` | `/users/` | ✅ JWT (Admin) | Liste et recherche tous les utilisateurs de la plateforme |
| `GET` | `/transactions/` | ✅ JWT (Admin) | Vue globale de toutes les transactions financières |

### 4.7 Documentation & Utilitaires

| Méthode | Endpoint | Auth requise | Description |
|---|---|---|---|
| `GET` | `/api/schema/` | ❌ Public | Schéma OpenAPI 3.0 (format YAML/JSON) |
| `GET` | `/api/docs/` | ❌ Public | Interface Swagger UI interactive |
| `GET` | `/api/health/` | ❌ Public | Healthcheck pour Railway/Render (readiness probe) |
| `GET` | `/admin/` | ✅ Session Django (Staff) | Interface d'administration Django native |

---

## 5. Sécurité — Mesures implémentées

### Authentification et tokens

| Mesure | Détail |
|---|---|
| **JWT RS256** | Cryptographie asymétrique RSA 2048 bits — le secret de signature ne quitte jamais le serveur backend |
| **Access Token court** | Durée de vie : 15 minutes — limite la fenêtre d'exposition en cas de vol |
| **Refresh Token HttpOnly** | Stocké dans un cookie `HttpOnly; Secure; SameSite=Lax` — inaccessible depuis JavaScript (anti-XSS) |
| **Token Blacklist** | À la déconnexion, le refresh token est inscrit en blacklist (table `token_blacklist` de SimpleJWT) |
| **Rotation des tokens** | À chaque refresh, un nouveau refresh token est émis et l'ancien blacklisté |

### Protection des endpoints

| Mesure | Détail |
|---|---|
| **Rate Limiting Django** | `django-ratelimit` — limitation des routes sensibles (login : 20/min, register : 20/min) |
| **Anti-Brute-Force métier** | Après 5 tentatives de connexion échouées, le compte est verrouillé 15 minutes |
| **Permissions par rôle** | Chaque vue vérifie `request.user.role` (`porteur`, `investisseur`, `admin`) avant d'autoriser l'action |
| **CORS strict** | `CORS_ALLOWED_ORIGINS` configuré explicitement — seul le domaine frontend autorisé |
| **CSRF Protection** | Middleware Django actif en production |

### Sécurité des paiements

| Mesure | Détail |
|---|---|
| **Signature Webhook Stripe** | Validation de la signature HMAC (`stripe.Webhook.construct_event`) avant tout traitement |
| **Idempotence** | Vérification du statut `PENDING` avant confirmation — évite les doubles confirmations |
| **Isolation** | La clé secrète Stripe n'est jamais exposée au frontend |

### Scan et audit automatique

| Outil | Usage |
|---|---|
| **Bandit** | Analyse statique Python — scan des vulnérabilités (injections SQL, eval, subprocess, etc.) dans le CI |
| **npm audit** | Audit des dépendances frontend dans le CI — bloque sur les vulnérabilités `high` |
| **Security Logger** | Journalisation des événements de sécurité (tentatives de login, succès/échecs) dans `security.log` |

---

## 6. Système de tests et couverture

### Backend (pytest + pytest-cov)

#### Suite de tests

| Module | Fichier | Cas testés |
|---|---|---|
| **Authentification** | `apps/authentication/tests/test_views.py` | Inscription valide, email dupliqué, mot de passe faible (4 variantes), connexion succès, mauvais mot de passe, compte non vérifié, mot de passe oublié |
| **Projets** | `apps/projects/tests/test_views.py` | Création porteur, refus investisseur, accès non authentifié, soumission, approbation admin, rejet admin, liste filtrée publique |
| **Investissements** | `apps/investments/tests/test_views.py` | Création session Stripe (mock), accès non authentifié, projet expiré, confirmation webhook |
| **Export CSV** | `apps/investments/tests/test_csv_export.py` | Accès non authentifié (401), refus porteur (403), succès investisseur, succès admin, colonnes CSV, données transaction, CSV vide, isolation entre utilisateurs, multi-transactions, champ N/A |
| **Notifications** | `apps/notifications/tests/test_notifications.py` | Liste (401, isolation, champs), limite, compteur non-lus (401, valeur, total lu), marquage ID unique, marquage tout, 401, isolation autres users |

#### Commandes d'exécution

```bash
# Depuis le dossier backend/
cd backend

# Activer l'environnement virtuel
source venv/bin/activate  # Linux/macOS
# ou : venv\Scripts\activate  # Windows

# Lancer la suite complète avec couverture
pytest --cov=apps --cov-report=term-missing --cov-fail-under=70 -v

# Rapport HTML interactif
pytest --cov=apps --cov-report=html
# → Rapport dans htmlcov/index.html

# Tests spécifiques
pytest apps/investments/tests/test_csv_export.py -v
pytest apps/notifications/tests/ -v
```

#### Configuration (`pytest.ini`)

```ini
[pytest]
DJANGO_SETTINGS_MODULE = nexora_backend.settings.development
python_files = tests.py test_*.py *_tests.py
```

> **Note :** Les tests utilisent `@override_settings(CACHES=locmem, CHANNEL_LAYERS=InMemory)` pour s'exécuter sans Redis réel en local tout en conservant la configuration Redis en production.

### Frontend (Vitest + React Testing Library)

```bash
# Depuis le dossier frontend/
cd frontend
npm install

# Tests en mode watch
npm run test

# Tests one-shot (CI)
npm run test -- --run

# Avec rapport de couverture
npx vitest run --coverage
```

**Périmètre testé :** Composants UI atomiques (Button, variantes, états disabled), hook `useAuth` (tokens, expiration), formulaires avec validation Zod, comportement asynchrone.

### Build de validation

```bash
# Build production frontend
cd frontend && npm run build
# → Génère le bundle optimisé dans frontend/dist/
```

---

## 7. Pipeline CI/CD

Le fichier `.github/workflows/ci.yml` orchestre 4 jobs parallèles sur chaque push/PR vers `main` :

```
push/PR → main
     │
     ├── [Job 1] 🐍 Backend Tests & Coverage
     │    ├── Service Redis (health-checked)
     │    ├── Installation dépendances Python
     │    ├── Génération clés RSA JWT
     │    ├── Migrations SQLite (base de test légère)
     │    ├── pytest --cov --cov-fail-under=70
     │    └── Upload coverage → Codecov
     │
     ├── [Job 2] ⚛️ Frontend Tests & Build
     │    ├── Installation npm ci
     │    ├── Vitest (continue-on-error)
     │    └── npm run build → artefact dist/
     │
     ├── [Job 3] 🔒 Security Audit
     │    ├── Bandit (severity: HIGH)
     │    └── npm audit (audit-level: high)
     │
     └── Si merge sur main :
          ├── [Job 4] 🚀 Deploy Frontend → Vercel
          └── [Job 5] 🚂 Deploy Backend → Railway
```

---

## 8. Difficultés rencontrées et solutions apportées

### 1. Authentification mixte WSGI/ASGI pour les WebSockets

**Problème :** Django est historiquement WSGI-only. L'ajout de WebSocket (Django Channels) nécessite un serveur ASGI (Daphne), ce qui crée des conflits de configuration entre les deux protocoles.

**Solution :** Configuration d'un point d'entrée ASGI unique dans `nexora_backend/asgi.py` avec un `ProtocolTypeRouter` qui sépare les requêtes HTTP (renvoyées à Django standard) et WebSocket (routées vers les `ChatConsumer` / `NotificationConsumer`). En production, Daphne gère les deux via le `Procfile`.

---

### 2. Tests sans Redis en environnement local/CI

**Problème :** Les tests Django Channels échouaient car Redis n'était pas disponible dans certains environnements de développement, causant des erreurs `ConnectionRefusedError`.

**Solution :** Utilisation du décorateur `@override_settings(CHANNEL_LAYERS={'default': {'BACKEND': 'channels.layers.InMemoryChannelLayer'}})` dans tous les tests. En CI, un service Redis 7-alpine est provisionné dans le job GitHub Actions pour les tests d'intégration.

---

### 3. Gestion du refresh token avec rotation et blacklist

**Problème :** L'implémentation du refresh token avec `HttpOnly Cookie` + rotation automatique + blacklist posait des problèmes d'extraction du token depuis le cookie dans `TokenRefreshView` de SimpleJWT (qui attend le token dans le body).

**Solution :** Création d'une vue `CustomTokenRefreshView` qui intercepte la requête, extrait le token depuis `request.COOKIES`, l'injecte dans les données avant de déléguer à la vue parente de SimpleJWT.

---

### 4. Auto-génération des clés RSA JWT

**Problème :** Les clés RSA (`private.pem`, `public.pem`) nécessaires pour JWT RS256 ne devaient pas être committées dans Git pour des raisons de sécurité, mais leur absence cassait le démarrage de l'application.

**Solution :** Logic d'auto-génération dans `settings/base.py` — si les fichiers n'existent pas, ils sont générés automatiquement au démarrage. En CI, une étape dédiée génère les clés avant les tests.

---

### 5. Isolation des données de test

**Problème :** Les tests d'exportation CSV et de notifications devaient s'assurer que les données d'un utilisateur ne fuient pas vers les requêtes d'un autre utilisateur.

**Solution :** Chaque classe de test crée ses propres utilisateurs et données dans `setUp()`. Les tests d'isolement créent explicitement deux utilisateurs et vérifient l'absence de données croisées dans les réponses.

---

### 6. Mode développement Stripe sans clés réelles

**Problème :** En développement local, l'absence d'une vraie clé Stripe (`STRIPE_SECRET_KEY`) empêchait de tester le flux d'investissement de bout en bout.

**Solution :** Détection automatique du mode mock — si `stripe.api_key == 'sk_test_mock'`, la vue simule l'ensemble du flux (création de session, confirmation de paiement, création de transaction) via la méthode `simulate_webhook()` sans appel réseau réel.

---

### 7. Performances des dashboard analytics

**Problème :** Les dashboards porteur et investisseur aggrégeaient de nombreuses données (projets, investissements, transactions, notifications) en une seule requête API, risquant des N+1 queries.

**Solution :** Utilisation de `select_related()` pour les ForeignKey, `annotate(Sum(...))` pour les agrégations, `values().distinct()` pour les comptages uniques — tout calculé au niveau de la base de données plutôt qu'en Python.

---

## 9. Perspectives d'amélioration V2.0

### Fonctionnalités

| Priorité | Fonctionnalité | Description |
|---|---|---|
| 🔴 Haute | **KYC automatisé** | Intégration avec Onfido ou Sumsub pour la vérification d'identité (pièce + selfie) en respectant la réglementation financière |
| 🔴 Haute | **Paiements récurrents** | Support des investissements récurrents (mensuels) via Stripe Subscriptions pour le crowdlending |
| 🟠 Moyenne | **Système de commentaires** | Forum de discussion par projet — Q&A entre porteurs et investisseurs |
| 🟠 Moyenne | **Watchlist / Favoris** | Suivi de projets sans investissement immédiat — alertes sur les mises à jour |
| 🟠 Moyenne | **Remboursements automatiques** | Déclencher des remboursements via Stripe Refunds si un projet n'atteint pas son objectif à l'échéance |
| 🟡 Normale | **Application mobile** | React Native pour iOS/Android — réutilisation des mêmes APIs REST |
| 🟡 Normale | **Rapports PDF** | Génération de relevés d'investissement en PDF (WeasyPrint / Reportlab) |
| 🟡 Normale | **Multi-devises** | Support EUR, USD, XOF (FCFA) avec conversion temps réel |

### Infrastructure et performance

| Domaine | Amélioration |
|---|---|
| **Caching avancé** | Cache Redis par vue avec invalidation intelligente (`django-cacheops`) |
| **CDN pour les assets** | Cloudfront ou Fastly pour servir les assets statiques du frontend |
| **Monitoring** | Intégration Sentry (erreurs temps réel) + Datadog (métriques) |
| **Tests E2E** | Suite Playwright ou Cypress pour les parcours critiques (création projet → investissement → confirmation) |
| **Rate Limiting distribué** | Déplacer le rate limiting vers Redis pour qu'il soit partagé entre toutes les instances backend |
| **Pagination cursor-based** | Remplacer la pagination offset par une pagination basée sur curseur pour les grandes collections |

### Qualité et conformité

| Domaine | Amélioration |
|---|---|
| **Conformité RGPD** | Endpoint d'export des données personnelles (DSAR), politique de rétention, droit à l'oubli |
| **Conformité financière** | Déclarations réglementaires AMF (France) pour le crowdfunding d'investissement |
| **Accessibilité WCAG** | Audit et corrections pour atteindre le niveau WCAG 2.1 AA complet |
| **Internationalisation** | Support i18n avec `react-i18next` + traductions FR/EN initiales |

---

## 10. Conclusion

La plateforme **Nexora** constitue une implémentation full-stack complète et production-ready d'un système de crowdfunding. Elle démontre la maîtrise de :

- **Architecture monorepo structurée** avec séparation claire backend/frontend et configuration par environnement.
- **API REST sécurisée** avec authentification JWT RS256, gestion des rôles fine, rate limiting et audit de sécurité automatique.
- **Temps réel via WebSocket** (Django Channels + Redis) pour la messagerie instantanée et les notifications push.
- **Paiements sécurisés** via l'intégration Stripe avec validation de signature webhook HMAC.
- **Pipeline CI/CD complet** orchestrant tests, audit sécurité et déploiements automatiques sur Vercel/Railway.
- **Documentation API interactive** via drf-spectacular (OpenAPI 3.0 / Swagger UI).
- **Suite de tests robuste** couvrant les modules critiques (authentification, projets, investissements, CSV export, notifications).

Ce projet constitue une base solide, extensible et maintainable pour évoluer vers une plateforme de financement participatif réglementée à l'échelle industrielle.

---

*Document généré le 03 Avril 2026 — Nexora Platform v1.0.0*
