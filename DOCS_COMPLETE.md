# 🎓 EduPlus Academy - Documentation Complète & Audit Technique

Ce document offre une vue d'ensemble exhaustive du projet **EduPlus Academy**, une plateforme éducative moderne pour étudiants, tuteurs et administrateurs.

---

## 🚀 1. Stack Technologique (The Tech Stack)

Le projet repose sur une architecture moderne **Full-Stack JavaScript/TypeScript**, privilégiant la performance, l'esthétique et la maintenabilité.

### Frontend (`/PFE`)
- **Vite & React 19**: Pour un environnement de développement ultra-rapide et une gestion d'interface réactive.
- **TypeScript**: Typage strict pour réduire les bugs et améliorer l'autocomplétion.
- **Tailwind CSS & @tailwindcss/vite**: Utilisation de la toute dernière version de Tailwind pour un styling utilitaire performant.
- **Framer Motion**: Pour les animations premium (transitions de pages, effets de survol, modales).
- **Lucide React**: Une bibliothèque d'icônes légère et cohérente.
- **Axios**: Gestion des requêtes API avec intercepteurs.

### Backend (`/backend`)
- **Node.js & Express**: Serveur API robuste et flexible.
- **Prisma ORM**: Pour une interaction type-safe avec la base de données PostgreSQL.
- **PostgreSQL**: Base de données relationnelle puissante pour gérer les entités complexes (Cours, Packs, Relations).
- **JWT (JSON Web Tokens)**: Authentification sécurisée sans état.
- **Bcrypt**: Hachage sécurisé des mots de passe.
- **Multer**: Gestion de l'upload de médias (Images, PDF, Vidéos).

---

## 🏗️ 2. Architecture Globale (High-Level Architecture)

### Structure du Répertoire
```
EduPlus/
├── PFE/                  # Application Frontend (React)
│   ├── src/
│   │   ├── components/   # Composants réutilisables (Home, Auth, Dashboard)
│   │   ├── context/      # AuthContext (Gestion de la session utilisateur)
│   │   ├── lib/          # Configuration Axios (api.ts)
│   │   ├── pages/        # Vues principales (Admin, Student, Trainer, Shared)
│   │   └── types/        # Interfaces TypeScript globales
└── backend/              # Serveur API (Express)
    ├── prisma/           # Schéma et migrations de la base de données
    ├── src/
    │   ├── controllers/  # Logique métier (Auth, Courses, Users, etc.)
    │   ├── middleware/   # Protection des routes (authMiddleware)
    │   ├── routes/       # Définition des endpoints API
    │   └── lib/          # Instance Prisma Client
```

---

## 💾 3. Schéma de Données (Database Schema)

Le schéma Prisma définit les relations clés qui font fonctionner la plateforme :

- **User**: Stocke les profils (Étudiant, Formateur, Admin) avec leurs attributs (niveau académique, classe, statut de vérification, téléphone, adresse).
- **Class / AcademicLevel**: Gère les groupes d'étudiants (BAC, 2ème année, etc.) et les classes personnalisées créées dynamiquement.
- **Pack & Subscription**: Système de vente de contenus. Un Pack contient plusieurs sujets. Un utilisateur s'abonne à un pack (Mode Groupe ou Individuel).
- **Course, Module, Lesson**: La structure pédagogique. Un cours est divisé en modules, eux-mêmes divisés en leçons (Vidéo, PDF, Texte).
- **Conversation & Message**: Système de messagerie intégré permettant les discussions directes ou par classe.
- **LanguageTestResult**: Gère le passage et la validation des tests de niveau requis lors de l'inscription.

---

## 🔑 4. Flux & Fonctionnalités Clés

### Authentification & Inscription
L'inscription est un processus en deux étapes :
1. **Infos Personnelles** : Création du compte de base.
2. **Pack Selection** : L'étudiant choisit son niveau (avec autocomplétion intelligente pour les classes personnalisées) et s'abonne à des packs spécifiques.

### Tableaux de Bord (Gatekeeping)
- **Étudiant** : Accès aux cours souscrits, suivi de progression, quiz et messagerie.
- **Formateur** : Gestion des classes, création de cours enrichis (Course Creator) et suivi des étudiants.
- **Administrateur** : Vue d'ensemble BI (Business Intelligence), gestion des utilisateurs, validation des paiements et notifications globales.

---

## 📁 5. Audit du Projet & Nettoyage

**Actions de nettoyage effectuées :**
- [x] Suppression de `PFE/src/assets/react.svg` (boilerplate inutile).
- [x] Unification de la typographie et des styles de navigation sur les pages d'auth.
- [x] Vérification de l'intégrité des imports dans `PackSelection.tsx` et `SignupPage.tsx`.

---

## 🗺️ 6. Plan d'Évolution (Future Roadmap)

Basé sur l'état actuel, voici les prochaines étapes recommandées pour finaliser la version de production :

### Phase A : Finitions Backend & Sécurité
1. **Intégration Temps Réel** : Migrer la messagerie d'un système à base d'API vers **Socket.io** pour des chats instantanés.
2. **Moteur BI Avancé** : Implémenter des agrégations complexes dans le `admin.controller` pour alimenter les graphiques de la page `BusinessIntelligence.tsx`.
3. **Upload Cloud** : Remplacer l'upload local par une intégration **AWS S3** ou **Cloudinary** pour le stockage des vidéos de cours.

### Phase B : Expérience Utilisateur
1. **Passerelle de Paiement** : Intégrer une API réelle (Flouci ou Stripe) pour automatiser la validation des comptes après l'achat d'un Pack.
2. **Système de Quiz Interactif** : Développer le moteur de rendu des questions dans `QuizPage.tsx` pour supporter différents types de questions (Vrai/Faux, Choix multiples).
3. **Tableau de Bord Mobile** : Optimiser les layouts Responsive pour les dashboards complexes.

### Phase C : Administration & Audit
1. **Audit Logs** : Suivre toutes les actions administratives critiques pour plus de transparence.
2. **Générateur de Rapports** : Permettre aux formateurs d'exporter les statistiques de réussite des étudiants en PDF.

### 🔮 7. Horizon Futur (Futuristic Goals)
1. **EduAI Assistant** : Intégration d'un tuteur IA basé sur les contenus des cours pour répondre aux questions des étudiants 24/7.
2. **Mobile App (React Native)** : Développement d'une application native pour une expérience mobile fluide et des notifications push.
3. **Marketplace de Tutorat** : Système de mise en relation directe entre étudiants et tuteurs pour des sessions de coaching personnalisées.
4. **Gamification Avancée** : Système de badges, classements et récompenses pour stimuler l'engagement des apprenants.

---
*Fin du document d'audit - EduPlus Academy 2026*
