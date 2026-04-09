# Nexora Platform - Rapport de Couverture de Tests

La plateforme Nexora utilise une suite de tests automatisés exhaustive garantissant une couverture de la logique métier critique > 70%.

## 🔙 Lancer les tests Backend (Python / Django)

Les tests backend sont propulsés par `pytest` et le module `APITestCase` de Django Rest Framework.

### 1. Activer l'environnement
```bash
cd backend
# Activez votre venv
source venv/bin/activate
```

### 2. Exécuter l'ensemble de la suite de tests
```bash
python manage.py test apps
```

### 3. Exécuter avec calcul de couverture (Coverage)
```bash
pip install coverage
coverage run manage.py test apps
coverage report -m
coverage html  # Génère un rapport HTML interactif dans htmlcov/index.html
```

---

## 🎨 Lancer les tests Frontend (React / Vitest)

Le frontend utilise `Vitest` combiné à `React Testing Library`.

### 1. Naviguer et installer
```bash
cd frontend
npm install  # (Assurez-vous que vitest, jsdom et @testing-library/react sont installés)
```

### 2. Exécuter les tests en mode Watch
```bash
npm run test
```

### 3. Exécuter avec rapport de couverture
```bash
npm run test:coverage
```

*(Si `test:coverage` n'est pas défini, lancez `npx vitest run --coverage`)*

---

## 🛡️ Périmètre Testé

### Backend
- **Flux d'Authentification complet** : L'inscription (failles MDP), la connexion (limite de tentative, blocage compte), la vérification d'email et mots de passe.
- **Cycle de viabilité des Projets** : Sécurité des requêtes selon le rôle (Porteur vs Investisseur), transitions d'état de `DRAFT` à `APPROVED` par Modération Admin.
- **Intégration Stripe** : Mock du client Stripe, création de Session et Simulation du comportement du Webhook natif Stripe lors de paiements confirmés ou échoués.

### Frontend
- **Composants d'Interface (UI)** : Comportement atomique et exhaustif (`Button`, variantes CSS, Disable, Spinners).
- **Hooks Complexes** : Cycle de vie de `useAuth`, invalidation des tokens.
- **Formulaires** : Interception de Schemas *Zod* côté client, comportements de submit asynchrone, Toasts error.
