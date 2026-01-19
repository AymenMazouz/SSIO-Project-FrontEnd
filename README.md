# SSIO - Frontend Dashboard

> **Développé par l'équipe ITouch**

Interface web moderne pour la gestion et la surveillance d'un système IoT sécurisé intégré avec l'écosystème FIWARE.

## À propos

### Contexte du Projet

Projet réalisé dans le cadre du **Master 2 - Systèmes et Services pour l'Internet des Objets (SSIO)** à l'**Université Gustave Eiffel**.

**Client** : Laboratoire IGM, Université Gustave Eiffel

### Équipe de Développement - ITouch

- **Mazouz Abderrahmane Aimen** (Chef d'Équipe)
- **Ghouar Yasmine**
- **Djouima Ahmed Yanis**
- **Nirak Zineddine**

## Architecture

### Vue d'ensemble

L'interface ITouch est une application React moderne qui fournit :

- **Tableau de bord interactif** : Visualisation en temps réel des données IoT
- **Gestion des utilisateurs et rôles** : Interface d'administration complète
- **Gestion des objets IoT** : Configuration et surveillance des capteurs
- **Système d'alertes** : Monitoring et notification des événements
- **Détection d'intrusion** : Visualisation des menaces de sécurité
- **Historique des données** : Analyse et exploration des données IoT
- **Personnalisation** : Thème clair/sombre et paramètres utilisateur

### Intégration Backend

Cette interface frontend est conçue pour fonctionner avec le backend SSIO FIWARE :

- **Authentication via Keyrock** : OAuth2 pour l'authentification sécurisée
- **API Gateway** : Communication sécurisée avec le backend Node.js
- **Orion Context Broker** : Données IoT en temps réel via NGSI-v2
- **PEP Proxy (Wilma)** : Contrôle d'accès et autorisation

## Quick Start

### Prérequis

- Node.js 18.x ou supérieur
- npm ou yarn
- Backend FIWARE opérationnel (voir repository backend)

### Installation

1. Cloner le repository :
```bash
git clone <REPOSITORY_URL>
cd Front
```

2. Installer les dépendances :
```bash
npm install
```

3. Configurer les variables d'environnement (si nécessaire) :
```bash
# Créer un fichier .env à la racine
# Ajouter l'URL du backend API
VITE_API_URL=http://localhost:3000
```

4. Lancer le serveur de développement :
```bash
npm run dev
```

L'application sera accessible sur : **http://localhost:8080**

## Technologies Utilisées

### Framework et Bibliothèques Principales

- **React 18.3** : Bibliothèque UI moderne et performante
- **TypeScript 5.8** : Typage statique pour plus de robustesse
- **Vite 5.4** : Build tool ultra-rapide avec HMR
- **React Router 6.30** : Gestion du routing côté client

### UI et Design

- **shadcn/ui** : Composants UI modernes et accessibles basés sur Radix UI
- **Tailwind CSS 3.4** : Framework CSS utility-first
- **Lucide React** : Icônes modernes et élégantes
- **Recharts 2.15** : Bibliothèque de graphiques pour React
- **next-themes** : Gestion du thème clair/sombre

### Gestion d'État et Formulaires

- **React Hook Form 7.61** : Gestion performante des formulaires
- **TanStack Query 5.83** : Gestion des requêtes et cache
- **Zod 3.25** : Validation de schémas TypeScript-first

### Composants UI Radix

- Alert Dialog, Avatar, Checkbox, Dialog, Dropdown Menu
- Navigation Menu, Popover, Select, Tabs, Toast, Tooltip
- Et plus de 30 composants accessibles et personnalisables

## Structure du Projet

```
src/
├── components/           # Composants réutilisables
│   ├── dashboard/       # Composants spécifiques au dashboard
│   └── ui/              # Composants UI shadcn/ui
├── contexts/            # Contextes React (Auth, Theme)
├── data/                # Données mockées pour développement
├── hooks/               # Custom React hooks
├── layouts/             # Layouts de pages
├── lib/                 # Utilitaires et helpers
└── pages/               # Pages de l'application
    ├── dashboard/       # Pages du dashboard
    │   ├── alerts/      # Gestion des alertes
    │   ├── iot/         # Gestion des objets IoT
    │   ├── roles/       # Gestion des rôles
    │   └── users/       # Gestion des utilisateurs
    ├── Landing.tsx      # Page d'accueil
    ├── Login.tsx        # Page de connexion
    └── NotFound.tsx     # Page 404
```

## Fonctionnalités Principales

### 🏠 Dashboard Overview
- Statistiques en temps réel (utilisateurs, IoT, alertes, intrusions)
- Graphiques interactifs d'activité
- Visualisation de l'état des objets IoT
- Tendances et indicateurs de performance

### 👥 Gestion des Utilisateurs
- Liste complète des utilisateurs
- Création, modification, suppression d'utilisateurs
- Attribution de rôles et permissions
- Filtrage et recherche avancée

### 🔐 Gestion des Rôles
- Définition des rôles personnalisés
- Configuration des permissions granulaires
- Vue détaillée des permissions par rôle

### 🌐 Gestion IoT
- Surveillance des objets IoT connectés
- Configuration des capteurs
- Visualisation de l'état en temps réel
- Historique des mesures

### 🚨 Alertes et Notifications
- Système d'alertes en temps réel
- Gestion et traitement des alertes
- Historique et archive des événements
- Notifications toast

### 🛡️ Détection d'Intrusion
- Visualisation des menaces détectées
- Analyse IA des comportements suspects
- Tableaux de bord de sécurité

### 📊 Historique des Données
- Exploration temporelle des données IoT
- Graphiques et statistiques historiques
- Export et analyse des données

### ⚙️ Personnalisation
- Thème clair/sombre
- Paramètres utilisateur
- Profil et préférences

## Scripts Disponibles

```bash
# Développement
npm run dev              # Lancer le serveur de développement (port 8080)

# Production
npm run build            # Build de production
npm run build:dev        # Build en mode développement
npm run preview          # Prévisualiser le build de production

# Qualité du code
npm run lint             # Vérifier le code avec ESLint
```

## Authentification

### Développement (Mock)

Pour le développement, l'authentification est simulée avec des identifiants en dur :

- **Username** : `test`
- **Password** : `123`

### Production

En production, l'authentification sera intégrée avec :

- **Keyrock** : Serveur OAuth2 pour l'authentification
- **JWT Tokens** : Gestion des sessions sécurisées
- **PEP Proxy** : Autorisation et contrôle d'accès

## Variables d'Environnement

Créer un fichier `.env` à la racine :

```env
# URL du backend API
VITE_API_URL=http://localhost:3000

# URL de Keyrock (si connexion directe)
VITE_KEYROCK_URL=http://localhost:3005

# Service FIWARE
VITE_FIWARE_SERVICE=openiot
VITE_FIWARE_SERVICE_PATH=/
```

## Développement

### Bonnes Pratiques

- Utiliser TypeScript pour tous les nouveaux composants
- Suivre les conventions de nommage shadcn/ui
- Documenter les composants complexes
- Tester les formulaires avec React Hook Form + Zod
- Utiliser TanStack Query pour les appels API

### Ajout de Composants UI

Pour ajouter de nouveaux composants shadcn/ui :

```bash
npx shadcn-ui@latest add [component-name]
```

## État du Développement

🚧 **En Développement Actif**

- ✅ Interface utilisateur complète
- ✅ Système de routing et navigation
- ✅ Composants dashboard fonctionnels
- ✅ Thème clair/sombre
- 🔄 Intégration API backend en cours
- 🔄 Authentication Keyrock OAuth2
- ⏳ Tests unitaires et E2E
- ⏳ Documentation API complète

## Licence

Voir le fichier [LICENSE](LICENSE) pour plus de détails.
