<div align="center">

# 🚀 Nexora Investment Platform

**La plateforme de financement participatif du futur.**  
Investissez dans l'innovation locale. Portez vos projets vers de nouveaux horizons.

[![CI Build](https://github.com/nexora/platform/actions/workflows/ci.yml/badge.svg)](https://github.com/nexora/platform/actions/workflows/ci.yml)
[![Coverage](https://codecov.io/gh/nexora/platform/branch/main/graph/badge.svg)](https://codecov.io/gh/nexora/platform)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB.svg?logo=python&logoColor=white)](https://python.org)
[![Django](https://img.shields.io/badge/Django-5.x-092E20.svg?logo=django&logoColor=white)](https://djangoproject.com)
[![React](https://img.shields.io/badge/React-18-61DAFB.svg?logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF.svg?logo=vite&logoColor=white)](https://vitejs.dev)

</div>

---

## 📖 Description du Projet

**Nexora** est une plateforme de **Crowdfunding & Crowdlending** sécurisée permettant la mise en relation entre **Porteurs de Projets** et **Investisseurs**.

### Fonctionnalités clés
- 🔐 **Authentification JWT RS256** avec cookies HttpOnly et rotation de tokens
- 💰 **Système "Tout ou Rien"** — paiements via Stripe avec séquestre automatique
- 📊 **Dashboards analytiques** par rôle (Porteur / Investisseur / Admin)
- 💬 **Messagerie temps réel** via WebSockets (Django Channels + Redis)
- 🔔 **Notifications in-app** avec un moteur d'événements centralisé
- 🛡️ **Sécurité industrielle** — KYC, DOMPurify, Rate Limiting, Bandit CI
- 📱 **Design Premium** — Glassmorphism, Framer Motion, Recharts

---

## 🏗️ Architecture

```
                     ┌─────────────────────────────┐
                     │   Client Web (React + Vite)  │
                     │   localhost:3000 / Vercel     │
                     └──────────┬──────────────┬────┘
                                │ HTTP/REST     │ WebSocket (wss://)
                                │ JWT Cookie    │
                     ┌──────────▼──────────┐   │
                     │  Cloudflare / Nginx  │   │
                     │  (Load Balancer)     │   │
                     └──────┬──────────┬───┘   │
                            │          │        │
              Route /api/v1 │          │ /ws/   │
                     ┌──────▼──────┐  ┌▼───────▼──────┐
                     │  Gunicorn   │  │  Daphne ASGI   │
                     │  (WSGI)     │  │  (WebSockets)  │
                     └──────┬──────┘  └───────┬────────┘
                            │                 │
                  ┌─────────▼─────────────────▼─────────┐
                  │         Django Application            │
                  │  apps: auth | projects | investments  │
                  │         messaging | notifications      │
                  └──────┬─────────────────────┬─────────┘
                         │                     │
            ┌────────────▼──────┐   ┌──────────▼──────────┐
            │  PostgreSQL 16    │   │  Redis 7             │
            │  (Base de données)│   │  (Cache + Channels)  │
            └───────────────────┘   └──────────────────────┘
                         │
          ┌──────────────┼──────────────────┐
          │              │                  │
  ┌───────▼──────┐ ┌─────▼──────┐ ┌────────▼─────┐
  │ Stripe API   │ │ Cloudinary │ │  Brevo SMTP  │
  │ (Paiements)  │ │ (Médias)   │ │  (Emails)    │
  └──────────────┘ └────────────┘ └──────────────┘
```

---

## 🛠️ Stack Technologique

### Frontend
| Technologie | Rôle |
|---|---|
| React 18 + Vite | Framework SPA + bundler |
| React Router 6 | Routing client-side |
| Framer Motion | Animations fluides |
| Recharts | Graphiques KPI & analytics |
| React Hook Form + Zod | Formulaires avec validation typée |
| Axios | Client HTTP avec intercepteurs JWT |
| DOMPurify | Protection XSS côté client |
| Vitest + jsdom | Tests unitaires & intégration |

### Backend
| Technologie | Rôle |
|---|---|
| Python 3.11 + Django 5 | Framework principal |
| Django REST Framework | API REST avec pagination |
| SimpleJWT (RS256) | Authentification asymétrique |
| Django Channels | WebSockets temps réel |
| Celery + Redis | Tâches asynchrones |
| Whitenoise | Serveur de fichiers statiques |
| Gunicorn + Daphne | Serveurs WSGI/ASGI production |
| Pytest + Coverage | Suite de tests & couverture |
| Bandit | Audit de sécurité Python |

### Services Tiers
| Service | Utilisation |
|---|---|
| **Stripe** | PaymentIntent, Webhook, séquestre |
| **Cloudinary** | Stockage médias + KYC documents |
| **Brevo / Gmail SMTP** | Emails transactionnels |
| **Railway** | Hébergement backend |
| **Vercel** | Hébergement frontend |

---

## ⚙️ Prérequis

Assurez-vous d'avoir installé :

| Outil | Version minimale |
|---|---|
| Node.js | ≥ 18.x |
| npm | ≥ 9.x |
| Python | ≥ 3.11 |
| PostgreSQL | ≥ 16 |
| Redis | ≥ 7.x |
| Git | Toute version récente |

> **Docker** peut remplacer PostgreSQL et Redis en développement local.

---

## 🚀 Installation Locale

### 1. Cloner le dépôt

```bash
git clone https://github.com/organisation/nexora.git
cd nexora
```

### 2. Backend (Django)

```bash
# Entrer dans le dossier backend
cd backend

# Créer et activer l'environnement virtuel
python -m venv venv
# Linux/Mac :
source venv/bin/activate
# Windows :
venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Copier et configurer les variables d'environnement
cp .env.example .env
# ⚠️  Ouvrez .env et remplissez DATABASE_URL, STRIPE_SECRET_KEY, REDIS_URL, etc.

# Appliquer les migrations
python manage.py migrate

# Créer un superutilisateur (admin)
python manage.py createsuperuser

# Lancer le serveur de développement
python manage.py runserver
```

✅ L'API est accessible sur `http://localhost:8000/api/v1/`  
✅ Health check disponible sur `http://localhost:8000/api/health/`

### 3. Frontend (React)

```bash
# Dans un nouveau terminal, depuis la racine du projet
cd frontend

# Installer les dépendances Node
npm install

# Copier et configurer les variables d'environnement
cp .env.example .env.local
# Assurez-vous que VITE_API_URL pointe vers http://localhost:8000/api/v1

# Lancer le serveur de développement Vite
npm run dev
```

✅ L'application est disponible sur `http://localhost:3000`

---

## 🔑 Variables d'Environnement

### Backend (`backend/.env`)

| Variable | Obligatoire | Description | Exemple |
|---|---|---|---|
| `SECRET_KEY` | ✅ | Clé secrète Django (≥50 chars) | `django-insecure-...` |
| `DEBUG` | ✅ | Mode debug (`True` en dev) | `True` |
| `ALLOWED_HOSTS` | ✅ | Hôtes autorisés (virgule) | `localhost,127.0.0.1` |
| `DATABASE_URL` | ✅ | Connexion PostgreSQL | `postgres://user:pwd@host/db` |
| `REDIS_URL` | ✅ | Endpoint Redis | `redis://localhost:6379/0` |
| `STRIPE_SECRET_KEY` | ✅ | Clé privée Stripe | `sk_test_...` |
| `STRIPE_PUBLISHABLE_KEY` | ✅ | Clé publique Stripe | `pk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | ✅ | Secret signature webhook | `whsec_...` |
| `CLOUDINARY_CLOUD_NAME` | ✅ | Nom du cloud Cloudinary | `moncloud` |
| `CLOUDINARY_API_KEY` | ✅ | Clé API Cloudinary | `123456789...` |
| `CLOUDINARY_API_SECRET` | ✅ | Secret Cloudinary | `abc123...` |
| `EMAIL_HOST_USER` | ✅ | Adresse SMTP d'envoi | `nexora@gmail.com` |
| `EMAIL_HOST_PASSWORD` | ✅ | Mot de passe SMTP (App Password) | `xxxx xxxx xxxx xxxx` |
| `FRONTEND_URL` | — | URL frontend pour redirections | `http://localhost:3000` |
| `CORS_ALLOWED_ORIGINS` | — | Origines CORS autorisées | `http://localhost:3000` |
| `SENTRY_DSN` | — | Endpoint monitoring Sentry | `https://...@sentry.io/...` |

### Frontend (`frontend/.env.local`)

| Variable | Obligatoire | Description | Exemple |
|---|---|---|---|
| `VITE_API_URL` | ✅ | URL de base de l'API REST | `http://localhost:8000/api/v1` |
| `VITE_WS_URL` | ✅ | URL des WebSockets | `ws://localhost:8000/ws` |
| `VITE_STRIPE_PUBLIC_KEY` | ✅ | Clé publique Stripe côté client | `pk_test_...` |

> **GitHub Actions** : Ces variables sont à configurer dans **Settings → Secrets and variables → Actions** de votre dépôt.

---

## 🧪 Lancer les Tests

### Backend (Pytest + Coverage)

```bash
cd backend
source venv/bin/activate

# Lancer tous les tests avec rapport de couverture
pytest --cov=. --cov-report=term-missing --cov-fail-under=70 -v

# Audit sécurité Python
pip install bandit
bandit -r . --exclude ./venv --severity-level medium

# Rapport HTML de couverture (ouvre ./htmlcov/index.html)
pytest --cov=. --cov-report=html
```

### Frontend (Vitest)

```bash
cd frontend

# Mode watch (développement)
npm run test

# Run unique (CI)
npm run test:run

# Avec rapport de couverture
npm run test:coverage

# Audit sécurité npm
npm audit --audit-level=high
```

---

## ☁️ Guide de Déploiement

### Frontend → Vercel

1. Connectez votre dépôt GitHub à [vercel.com](https://vercel.com)
2. Configurez le **Root Directory** sur `frontend`
3. Ajoutez les variables d'environnement dans l'interface Vercel
4. Le fichier `frontend/vercel.json` gère automatiquement les rewrites SPA et les headers de sécurité

*Déploiement automatisé via CI/CD sur chaque push sur `main`.*

### Backend → Railway

1. Créez un projet sur [railway.app](https://railway.app)
2. Ajoutez un service **PostgreSQL** et récupérez `DATABASE_URL`
3. Ajoutez un service **Redis** et récupérez `REDIS_URL`
4. Configurez les variables d'environnement, notamment :
   ```
   DJANGO_SETTINGS_MODULE=nexora_backend.settings.production
   SECRET_KEY=<générez avec python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())">
   ALLOWED_HOSTS=votre-app.up.railway.app
   ```
5. Le `Procfile` orchestre automatiquement Gunicorn + les migrations (`release`)

*Déploiement automatisé via CI/CD sur chaque push sur `main`.*

### Secrets GitHub Actions à configurer

| Secret | Description |
|---|---|
| `VERCEL_TOKEN` | Token API Vercel |
| `VERCEL_ORG_ID` | ID de votre organisation Vercel |
| `VERCEL_PROJECT_ID` | ID du projet Vercel |
| `RAILWAY_TOKEN` | Token d'accès Railway |

---

## 🌐 Endpoints API Principaux

Base URL : `https://api.nexora.io/api/v1/`

### 🔐 Authentification
| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register/` | Inscription nouvel utilisateur |
| `POST` | `/auth/login/` | Connexion (retourne access token) |
| `POST` | `/auth/logout/` | Déconnexion (blacklist refresh) |
| `POST` | `/auth/token/refresh/` | Rafraîchissement du token |
| `POST` | `/auth/password/reset/` | Demande réinitialisation |
| `GET` | `/auth/me/` | Profil utilisateur courant |

### 📁 Projets
| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/projects/` | Liste des projets (paginée, filtrable) |
| `POST` | `/projects/` | Créer un projet (porteur) |
| `GET` | `/projects/{id}/` | Détail d'un projet |
| `PATCH` | `/projects/{id}/` | Modifier un projet |
| `GET` | `/projects/my/` | Projets du porteur connecté |
| `POST` | `/projects/{id}/publish/` | Soumettre pour validation |

### 💰 Investissements
| Méthode | Endpoint | Description |
|---|---|---|
| `POST` | `/investments/` | Créer un investissement + PaymentIntent |
| `GET` | `/investments/my/` | Mes investissements |
| `GET` | `/investments/portfolio/` | Vue portfolio investisseur |
| `POST` | `/investments/webhooks/stripe/` | Webhook Stripe (paiements) |

### 💬 Messagerie
| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/messages/conversations/` | Liste des conversations |
| `POST` | `/messages/conversations/` | Nouvelle conversation |
| `GET` | `/messages/conversations/{id}/messages/` | Messages d'une conversation |
| `POST` | `/messages/conversations/{id}/messages/` | Envoyer un message |

### 🔔 Notifications
| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/notifications/` | Toutes les notifications |
| `PATCH` | `/notifications/{id}/read/` | Marquer comme lu |
| `POST` | `/notifications/mark-all-read/` | Tout marquer comme lu |

### 🩺 Santé Système
| Méthode | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health/` | Readiness probe (DB + Redis) |

---

## 📁 Structure des Dossiers

```
nexora/
├── .github/
│   └── workflows/
│       └── ci.yml              # Pipeline CI/CD complet
├── backend/
│   ├── apps/
│   │   ├── authentication/     # JWT RS256, KYC, Rate Limiting
│   │   ├── projects/           # CRUD projets + workflow validation
│   │   ├── investments/        # Stripe, séquestre, PaymentIntent
│   │   ├── messaging/          # WebSocket peer-to-peer
│   │   ├── notifications/      # Moteur d'événements + push
│   │   └── admin_panel/        # Dashboards admin & statistiques
│   ├── nexora_backend/
│   │   ├── settings/
│   │   │   ├── base.py         # Configuration commune
│   │   │   ├── development.py  # Config développement
│   │   │   └── production.py   # Config production (hardened)
│   │   ├── urls.py             # Routeur URL principal
│   │   ├── asgi.py             # Entry-point ASGI (WebSockets)
│   │   └── wsgi.py             # Entry-point WSGI (HTTP)
│   ├── healthcheck.py          # Readiness probe /api/health/
│   ├── manage.py
│   ├── Procfile                # Déploiement Railway/Render
│   ├── requirements.txt        # Dépendances Python
│   └── .env.example            # Template des variables d'env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/         # Navbar, Footer, Sidebar
│   │   │   ├── shared/         # KPICard, ProgressBar, etc.
│   │   │   └── ui/             # Button, Input, Badge, Modal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx # État global d'authentification
│   │   │   └── SocketContext.jsx # Connexion WebSocket globale
│   │   ├── hooks/              # useAuth, useSocket, useDashboard...
│   │   ├── pages/
│   │   │   ├── auth/           # Login, Register, ResetPassword
│   │   │   ├── public/         # Landing, Explorateur, Détail projet
│   │   │   ├── porteur/        # Dashboard porteur + Wizard création
│   │   │   ├── investisseur/   # Dashboard investisseur + Portfolio
│   │   │   └── admin/          # Panneau d'administration
│   │   ├── router/
│   │   │   └── AppRouter.jsx   # Routing protégé par rôle
│   │   ├── services/           # api.js, investments, notifications...
│   │   ├── styles/             # variables.css, animations.css
│   │   └── tests/
│   │       └── setup.js        # Polyfills Vitest / jsdom
│   ├── vercel.json             # Config Vercel (SPA rewrites + headers)
│   ├── vite.config.js          # Config Vite + Vitest
│   └── package.json
└── README.md
```

---

## 🤝 Contribution

1. Forkez le projet
2. Créez une branche feature : `git checkout -b feature/ma-fonctionnalite`
3. Commitez vos changements : `git commit -m 'feat: ajouter ma fonctionnalité'`
4. Pushez vers la branche : `git push origin feature/ma-fonctionnalite`
5. Ouvrez une **Pull Request** vers `main`

> Les PRs déclenchent automatiquement la suite CI complète (tests backend + frontend + audit sécurité). Toute PR avec coverage < 70% sera bloquée.

---

## 📜 Licence

Ce projet est sous licence **MIT** — voir le fichier [LICENSE](LICENSE) pour plus de détails.

---

<div align="center">
  Développé avec ❤️ · Nexora Investment Platform · 2025
</div>
"# Nexora" 
