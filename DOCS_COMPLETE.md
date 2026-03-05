# 🎓 EduPlus Academy - Documentation Complète & Audit Technique

+sipplification ede voiyeur pour le utilistaeur human normal cuz i think we fuckin aliens
+ i want to make it more simple for the user to understand and use the website
+ les classes tsir incrimentation par groupe orbot bl admin
+ formateur tsir el creation mte3ou fl admnistration
+ payment bch ysir before el access to dashboard
+ autre suprrime
+layout des cours pour le formateur
+pack linked by class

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

## 📁 5. Audit du Projet & Nettoyage (Actualisé Février 2026)

**Actions récentes et intégrations effectuées :**
- [x] **Profil Étudiant** : Implémentation complète (Frontend/Backend) du profil, incluant la mise à jour des infos personnelles et l'affichage des classes.
- [x] **Course Creator Premium** : Amélioration du design et ajout de restrictions sur les types de fichiers (Vidéos uniquement pour les leçons vidéo).
- [x] **Refonte Backend/Prisma** : Migration du schéma pour supporter les relations classes-cours et réinitialisation propre de la base de données.
- [x] **Correctifs de Types** : Résolution des erreurs TypeScript dans les contrôleurs de chat et les composants React.
- [x] **Nettoyage UI** : Suppression du boilerplate Vite, unification des styles d'authentification et élimination des imports dupliqués (`useState` dans `PacksSection`).
- [x] **Optimisation Home** : Amélioration des sections CTA et Packs pour une expérience plus fluide.

---

## 🗺️ 6. Plan d'Évolution (Future Roadmap v2)

Voici les priorités actuelles pour finaliser la version de production :

### Phase A : Temps Réel & Médias
1. **Communication Instantanée** : Intégrer **Socket.io** pour remplacer le polling API actuel des messages par un système temps réel robuste.
2. **Infrastructure Cloud** : Migration des uploads locaux (`Multer`) vers **AWS S3** ou **Cloudinary** pour une diffusion vidéo optimisée.

### Phase B : Monétisation & UX
1. **Paiement Automatisé** : Intégration d'une passerelle (Stripe/Flouci) pour la validation automatique des abonnements aux Packs.
2. **Interactivité Accrue** : Développement complet du moteur de quiz interactif avec feedback immédiat pour l'étudiant.

### Phase C : Administration & BI
1. **Tableau de Bord BI** : Finalisation des agrégations de données backend pour les graphiques de performance globale dans l'admin.
2. **Exportation de Rapports** : Génération automatique de PDF pour les certificats de réussite et les rapports de progression.

### 🔮 7. Horizon Futur (Futuristic Goals)
1. **EduAI Assistant** : Intégration d'un tuteur IA basé sur les contenus des cours pour répondre aux questions des étudiants 24/7.
2. **Mobile App (React Native)** : Développement d'une application native pour une expérience mobile fluide et des notifications push.
3. **Marketplace de Tutorat** : Système de mise en relation directe entre étudiants et tuteurs pour des sessions de coaching personnalisées.
4. **Gamification Avancée** : Système de badges, classements et récompenses pour stimuler l'engagement des apprenants.

---
*Fin du document d'audit - EduPlus Academy 2026*
