# Backlog Jira Détaillé - EduPlus Academy (PFE)

Ce document contient les **User Stories** prêtes à être copiées dans Jira. Chaque ticket inclut la description standard, les critères d'acceptation et l'estimation de complexité (Story Points).

---

## 🏗️ EPIC-1 : Fondations & UI/UX

### [EPA-1] Initialisation de l'architecture Frontend
*   **Description** : En tant que **Développeur**, je veux initialiser le projet React avec Vite et Tailwind CSS afin d'avoir un environnement de développement performant.
*   **Critères d'Acceptation** :
    *   [x] Le projet React tourne avec Vite (`npm run dev`).
    *   [x] Tailwind CSS est configuré et fonctionnel.
    *   [x] React Router DOM est installé.
    *   [x] La structure de dossiers (pages, components, assets) est respectée.
*   **Story Points** : 3
*   **Priorité** : Highest

### [EPA-2] Design de la Landing Page
*   **Description** : En tant que **Visiteur**, je veux voir une page d'accueil attrayante qui explique la valeur de la plateforme pour m'inciter à m'inscrire.
*   **Critères d'Acceptation** :
    *   [x] Hero Section avec titre accrocheur et animation de fond "Aurora".
    *   [x] Section "Fonctionnalités" avec cartes interactives (Spotlight effect).
    *   [x] Section "Avis" (Testimonials) et Footer complet.
    *   [x] Responsive sur Mobile et Desktop.
*   **Story Points** : 8
*   **Priorité** : High

### [EPA-3] Interface d'Authentification (UI)
*   **Description** : En tant qu'**Utilisateur**, je veux une interface unique pour me connecter ou m'inscrire, avec choix de mon rôle (Étudiant ou Formateur).
*   **Critères d'Acceptation** :
    *   [x] Modal qui s'ouvre par dessus la Landing Page (`AnimatePresence`).
    *   [x] Sélecteur de rôle (Étudiant = Bleu / Formateur = Jaune).
    *   [x] Formulaire bascule entre "Login" et "Register".
    *   [x] Validation visuelle des champs (email, mot de passe).
*   **Story Points** : 5
*   **Priorité** : High

---

## 🎓 EPIC-2 : Espace Étudiant

### [EPA-4] Structure du Dashboard Étudiant
*   **Description** : En tant qu'**Étudiant**, je veux un tableau de bord avec une navigation latérale pour accéder rapidement à mes cours et ma progression.
*   **Critères d'Acceptation** :
    *   [x] Sidebar latérale (fixe sur Desktop, drawer sur Mobile).
    *   [x] Menu avec liens : Accueil, Mes Cours, Progression, Quiz, Messages.
    *   [x] Header avec barre de recherche et avatar utilisateur.
*   **Story Points** : 5
*   **Priorité** : High

### [EPA-5] Consultation d'un Cours (Lecteur Vidéo)
*   **Description** : En tant qu'**Étudiant**, je veux visionner les vidéos de cours et voir le plan du cours pour organiser mon apprentissage.
*   **Critères d'Acceptation** :
    *   [x] Lecteur vidéo principal (Player).
    *   [x] Liste des chapitres en accordéon (Curriculum) à droite.
    *   [x] Indicateur de cours terminé (Checkmark).
    *   [x] Bouton "Chapitre Suivant".
*   **Story Points** : 8
*   **Priorité** : High

### [EPA-6] Interface de Quiz Interactif
*   **Description** : En tant qu'**Étudiant**, je veux passer des quiz à la fin des modules pour valider mes connaissances.
*   **Critères d'Acceptation** :
    *   [x] Affichage question par question.
    *   [x] Timer (compte à rebours) pour chaque question.
    *   [x] Feedback immédiat (Vert/Rouge) après sélection.
    *   [x] Écran de résultats avec score final et option "Recommencer".
*   **Story Points** : 8
*   **Priorité** : Medium

---

## �‍🏫 EPIC-3 : Espace Formateur

### [EPA-7] Dashboard de Gestion (Overview)
*   **Description** : En tant que **Formateur**, je veux voir un résumé de mon activité (nombre d'élèves, revenus) pour suivre ma performance.
*   **Critères d'Acceptation** :
    *   [x] Cartes de statistiques (KPIs) en haut de page.
    *   [x] Graphique simple des revenus/inscriptions.
    *   [x] Liste des derniers inscrits.
*   **Story Points** : 5
*   **Priorité** : Medium

### [EPA-8] Gestion des Cours (CRUD UI)
*   **Description** : En tant que **Formateur**, je veux une interface pour créer, modifier et supprimer mes cours.
*   **Critères d'Acceptation** :
    *   [x] Liste des cours avec statut (Publié/Brouillon).
    *   [x] Bouton "Créer un nouveau cours".
    *   [x] Formulaire d'édition (Titre, Description, Prix).
*   **Story Points** : 8
*   **Priorité** : High

---

## 📡 EPIC-4 : Backend & API (Prochain Sprint)

### [EPA-9] Initialisation Serveur Node.js
*   **Description** : En tant que **Développeur Backend**, je veux mettre en place un serveur Express sécurisé pour gérer les requêtes API.
*   **Critères d'Acceptation** :
    *   [x] Serveur Express opérationnel sur le port 5000.
    *   [x] Configuration TypeScript (`tsconfig.json`).
    *   [x] Middlewares de sécurité : `helmet`, `cors`, `morgan`.
    *   [x] Route de santé (`/api/health`) fonctionnelle.
*   **Story Points** : 3
*   **Priorité** : Highest

### [EPA-10] Authentification API (Auth Routes)
*   **Description** : En tant qu'**Utilisateur**, je veux m'inscrire et me connecter via l'API pour sécuriser mon accès.
*   **Critères d'Acceptation** :
    *   [ ] Route `POST /api/auth/register` (Création compte).
    *   [ ] Route `POST /api/auth/login` (Vérification credentials).
    *   [ ] Hashage des mots de passe (bcrypt).
    *   [ ] Génération de Token JWT en réponse.
    *   [ ] Middleware `authenticateToken` pour protéger les routes privées.
*   **Story Points** : 8
*   **Priorité** : Highest

### [EPA-11] Modélisation Base de Données (Prisma)
*   **Description** : En tant que **Développeur**, je veux définir le schéma de données pour stocker les utilisateurs et les cours de manière structurée.
*   **Critères d'Acceptation** :
    *   [ ] Installer PostgreSQL et Prisma ORM.
    *   [ ] Créer le modèle `User` (id, email, password, role).
    *   [ ] Créer le modèle `Course` (id, title, price, authorId).
    *   [ ] Créer le modèle `Lesson` (id, title, videoUrl, courseId).
    *   [ ] Exécuter la migration (`npx prisma migrate dev`).
*   **Story Points** : 5
*   **Priorité** : High

---

## 📊 EPIC-6 : Business Intelligence (Pour ton binôme)

### [EPA-12] Définition des KPIs & Sources
*   **Description** : En tant que **Data Analyst**, je veux identifier les indicateurs clés à suivre pour concevoir les tableaux de bord.
*   **Critères d'Acceptation** :
    *   [x] Liste des KPIs validée (Taux de réussite, Revenus, Abandons).
    *   [ ] Identification des tables SQL sources pour chaque KPI.
*   **Story Points** : 3
*   **Priorité** : Medium

### [EPA-13] ETL & Pipeline de Données
*   **Description** : En tant que **Développeur BI**, je veux extraire les données de la base PostgreSQL pour les transformer en format analytique.
*   **Critères d'Acceptation** :
    *   [ ] Script d'export des données (Python/Pandas ou outil ETL).
    *   [ ] Nettoyage des données (gestion des valeurs nulles).
    *   [ ] Chargement dans un Data Warehouse ou fichier structuré (CSV/Parquet).
*   **Story Points** : 8
*   **Priorité** : High

---

## �️ EPIC-5 : Messagerie & Social

### [EPA-14] Refonte Messagerie Mobile (Master-Detail)
*   **Description** : En tant qu'**Utilisateur Mobile**, je veux une interface de messagerie fluide qui sépare la liste des contacts de la conversation active.
*   **Critères d'Acceptation** :
    *   [x] Vue liste des contacts (Sidebar).
    *   [x] Vue conversation active (Chat Window).
    *   [x] Bouton "Retour" sur mobile pour revenir à la liste.
    *   [x] Transitions animées lors du changement de vue.
*   **Story Points** : 5
*   **Priorité** : Medium
