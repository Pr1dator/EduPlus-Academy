## 📌 Sprint 0 — Analyse & Conception (2 semaines)

**Objectif :** Spécifier les besoins, concevoir l'architecture, modéliser la base de données et initialiser les projets.

### Backlog Sprint 0

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
| S0-01 | Rédaction du cahier des charges et identification des acteurs (Étudiant, Formateur, Admin) | Binôme | 3 | DevOps |
| S0-02 | Étude de l'existant (Moodle, Google Classroom, Udemy) + analyse comparative | Aziz | 3 | BI |
| S0-03 | Diagrammes UML : cas d'utilisation général + par acteur | Binôme | 5 | DevOps |
| S0-04 | Diagramme de classes (28 modèles Prisma) | Khalil | 5 | Backend |
| S0-05 | Conception de l'architecture 3-tiers (React / Express / PostgreSQL) | Khalil | 3 | DevOps |
| S0-06 | Initialisation projet Frontend : React 19 + Vite + TypeScript + Tailwind CSS | Khalil | 3 | Frontend |
| S0-07 | Initialisation projet Backend : Express + Prisma 7 + PostgreSQL + TypeScript | Khalil | 3 | Backend |
| S0-08 | Modélisation complète de la BDD (28 modèles Prisma) : User, Course, Module, Lesson, Group, Level, Pack, Quiz, UserGamification, Achievement, UserAchievement, etc. | Khalil | 8 | Backend |
| S0-09 | Configuration Git/GitHub + structure de branches | Binôme | 2 | DevOps |
| S0-10 | Définition du Product Backlog (20+ User Stories) et planification des sprints | Binôme | 3 | DevOps |
| S0-11 | Identification des KPIs Business Intelligence (taux de réussite, revenus, abandons, performance ## 🚀 Sprint 1 — Espace Visiteur & Authentification (2 semaines)

**Objectif :** Mettre en place la vitrine de la plateforme pour les visiteurs et le système de base d'authentification.

> 💡 **Logique fonctionnelle :** Le point d'entrée de l'application. Les visiteurs découvrent l'offre (Landing page, Packs, À propos) et créent leur compte (Authentification de base).

### Backlog Sprint 1

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| | **🌐 Espace Visiteur (Pages Publiques)** | | | |
| S1-01 | **Landing Page — Hero Section** : Animation Aurora, titre accrocheur, CTA d'inscription | Khalil | 5 | Frontend |
| S1-02 | **Landing Page — Sections** : Ecosystem, Features, StrategicInsights, ExperienceSection, LiveClasses, Testimonials | Khalil | 8 | Frontend |
| S1-03 | **Landing Page — HeroCarousel** : Carrousel d'images/slides en page d'accueil | Khalil | 3 | Frontend |
| S1-04 | **Navbar & Footer** : Navigation responsive, liens, informations de contact, réseaux sociaux | Khalil | 3 | Frontend |
| S1-05 | **Page Packs** : Affichage des packs disponibles (Primaire, Collège, Secondaire, Langues) avec prix | Khalil | 5 | Frontend |
| S1-06 | **Page Offres** : Affichage des offres promotionnelles avec cartes interactives | Khalil | 3 | Frontend |
| S1-07 | **Page À Propos** : Présentation de l'équipe et de la mission EduPlus | Khalil | 2 | Frontend |
| | **🔐 Authentification de Base** | | | |
| S1-08 | **Modal d'authentification** : Login/Register avec sélection de rôle, validation des champs | Khalil | 5 | Frontend |
| S1-09 | **API Authentification** : POST /auth/register, POST /auth/login, middleware authenticateToken | Khalil | 8 | Backend |
| S1-10 | **Vérification email** : Envoi de code par Nodemailer, page VerifyPage, validation du code | Khalil | 5 | Backend |
| S1-11 | **ProtectedRoute** : HOC de protection des routes par rôle | Khalil | 2 | Frontend |

**Total Sprint 1 : 49 SP**

---

## 🛡️ Sprint 2 — Espace Administrateur (Base) & Inscriptions (2 semaines)

**Objectif :** Permettre à l'administrateur de gérer les utilisateurs et les classes tôt dans le cycle, et finaliser le flux d'inscription et de paiement pour les étudiants.

> 💡 **Logique fonctionnelle :** Avant de créer des cours, l'administrateur doit configurer la plateforme (validation des formateurs, création des classes/groupes). Parallèlement, l'étudiant finalise son processus d'inscription par le paiement.

### Backlog Sprint 2

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| | **🏠 Administration de Base** | | | |
| S2-01 | **AdminDashboard** : Layout admin (Overview, Users, Classes, Paiements) et navigation | Khalil | 5 | Frontend |
| S2-02 | **AdminOverview & API** : KPIs globaux (étudiants, formateurs), Endpoint /admin/stats | Khalil | 5 | Frontend |
| S2-03 | **Profil Admin** : Page de gestion du profil administrateur | Khalil | 3 | Frontend |
| | **👥 Gestion des Utilisateurs & Classes (Admin)** | | | |
| S2-04 | **Gestion des Utilisateurs** : Tableau CRUD étudiants/formateurs, filtres, recherche | Khalil | 8 | Frontend |
| S2-05 | **API Admin Users** : CRUD complet utilisateurs, gestion spécialisations formateur | Khalil | 8 | Backend |
| S2-06 | **Gestion des Classes (ClassManagement)** : Gestion des groupes par niveau/pack, assignation | Khalil | 13 | Frontend |
| | **📦 Inscription & Paiement (Étudiant ↔ Admin)** | | | |
| S2-07 | **Page d'inscription multi-étapes** : Profil → Sélection de packs → Succès | Khalil | 8 | Frontend |
| S2-08 | **Sélection de packs & API** : Interface de choix, CRUD packs, CRUD niveaux, souscription | Khalil | 8 | Fullstack |
| S2-09 | **Système de paiement** : RIB (upload preuve) + Stripe (Checkout, webhook) | Khalil | 13 | Backend |
| S2-10 | **Auto-assignation aux groupes** : Après paiement, assignation à un groupe | Khalil | 5 | Backend |
| S2-11 | **Gestion des Paiements (Admin)** : Interface de vérification manuelle et approbation | Khalil | 5 | Frontend |

**Total Sprint 2 : 81 SP**

---

## 🎓 Sprint 3 — Espace Formateur & Étudiant (Cours, Sessions Live & Profils) (2.5 semaines)

**Objectif :** Construire le cœur pédagogique : dashboards, profils, flux complet de création/consultation des cours, et sessions live vidéo (Jitsi).

> 💡 **Logique fonctionnelle :** Les utilisateurs sont validés et affectés à leurs classes. Les formateurs peuvent créer du contenu ciblé et animer des sessions en direct, et les étudiants peuvent consulter les cours et rejoindre les sessions live. Les sessions live font partie intégrante de l'expérience pédagogique aux côtés des cours.

### Backlog Sprint 3

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| | **📐 Dashboards & Profils** | | | |
| S3-01 | **DashboardLayout & Sidebar** : Pour Formateur et Étudiant, responsive | Khalil | 8 | Frontend |
| S3-02 | **VerificationGate & Système d'upload** : Multer middleware pour vidéo, PDF, audio | Khalil | 8 | Fullstack |
| S3-03 | **Page Profil & API** : Modification du profil, avatar, mot de passe (Shared) | Khalil | 8 | Fullstack |
| S3-04 | **Abonnements & Modal** : Modal de découverte, page des abonnements actifs | Khalil | 5 | Frontend |
| | **👨‍🏫 Côté Formateur — Création de Cours** | | | |
| S3-05 | **Dashboard Formateur & API** : Vue d'ensemble, KPIs, graphiques | Khalil | 8 | Fullstack |
| S3-06 | **TrainerSpecialization & Accueil** : Page d'accueil de gestion par spécialisation | Khalil | 8 | Frontend |
| S3-07 | **CourseManagement & CourseCreator** : Interface de création avec drag-and-drop | Khalil | 13 | Frontend |
| S3-08 | **API CRUD Cours complet** : POST/PUT/DELETE cours, modules, leçons, upload | Khalil | 8 | Backend |
| | **👨‍🎓 Côté Étudiant — Consultation de Cours** | | | |
| S3-09 | **Dashboard Étudiant & API** : KPIs, cours actifs, progression | Khalil | 8 | Fullstack |
| S3-10 | **Page Consultation de Cours** : Lecteur vidéo, PDF, audio, suivi de leçon | Khalil | 13 | Frontend |
| S3-11 | **API Cours Étudiant** : GET /courses (filtré), validation des leçons | Khalil | 8 | Backend |
| S3-12 | **Page Progression** : Visualisation de la progression par cours | Khalil | 5 | Frontend |
| | **🎥 Sessions Live (Formateur crée → Étudiant rejoint)** | | | |
| S3-13 | **Sessions Live Formateur & Étudiant** : Interface de création, planification et liste de sessions | Khalil | 8 | Frontend |
| S3-14 | **Intégration Jitsi Meet & API Sessions** : Composant JitsiRoom, CRUD sessions, notifications | Khalil | 13 | Real-time |

**Total Sprint 3 : 121 SP**

---

## 📝 Sprint 4 — Quiz, Évaluations & Intelligence Artificielle (2.5 semaines)

**Objectif :** Intégrer le système d'évaluation (quiz, tests de placement) avec un fort appui de l'Intelligence Artificielle.

> 💡 **Logique fonctionnelle :** Une fois le cours assimilé, l'étudiant doit être évalué. L'IA intervient ici pour assister le formateur (génération de quiz) et accompagner l'étudiant (chatbot, recommandations).

### Backlog Sprint 4

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| | **👨‍🏫 Formateur — Quiz & Analytics** | | | |
| S4-01 | **TrainerQuizManagement & API** : Interface CRUD quiz, gestion des questions | Khalil | 13 | Fullstack |
| S4-02 | **Quiz Analytics Formateur** : Statistiques et suivi des étudiants | Khalil | 8 | Frontend |
| | **👨‍🎓 Étudiant — Passage de Quiz & Tests** | | | |
| S4-03 | **Page Quiz Étudiant & API** : Passage de quiz, timer, résultats | Khalil | 13 | Fullstack |
| S4-04 | **Test de Placement Linguistique** : Auto-assignation, QCM, calcul du niveau | Khalil | 13 | Fullstack |
| | **🤖 Intelligence Artificielle (Évaluations & Assistances)** | | | |
| S4-05 | **🤖 Génération IA de Quiz depuis PDF** : Upload PDF → LLaMA 3.3 génère les QCM | Khalil | 8 | IA |
| S4-06 | **🤖 Génération IA de Tests de Placement** : Auto-génération de tests via PDF | Khalil | 5 | IA |
| S4-07 | **🤖 Chatbot IA (EduBot)** : Interface flottante + API avec streaming SSE | Khalil | 13 | IA |
| S4-08 | **🤖 Recommandations IA personnalisées** : Analyse profil et API recommandations | Khalil | 13 | IA |

**Total Sprint 4 : 86 SP**

---

## 💬 Sprint 5 — Messagerie, Notifications & Supervision Admin (2 semaines)

**Objectif :** Implémenter la messagerie instantanée, le système de notifications et la supervision admin des cours/tests.

> 💡 **Logique fonctionnelle :** Le parcours académique et les sessions live sont complets. On ajoute la messagerie pour la communication directe formateur ↔ étudiant, et les outils de supervision/notification pour l'admin.

### Backlog Sprint 5

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| | **🔌 Infrastructure Temps Réel & Messagerie** | | | |
| S5-01 | **Initialisation Socket.IO** : Context React, authentification, rooms | Khalil | 8 | Real-time |
| S5-02 | **Page Messages & API** : Messagerie 1-to-1, typings, CRUD | Khalil | 13 | Fullstack |
| | **🔔 Notifications & Supervision Admin** | | | |
| S5-03 | **Système de Notifications (Admin & User)** : Création ciblée, API Socket.IO | Khalil | 13 | Fullstack |
| S5-04 | **Supervision des Cours & Tests (Admin)** : Vues et filtres administrateur | Khalil | 8 | Frontend |

**Total Sprint 5 : 42 SP**

---

## ✨ Sprint 6 — Business Intelligence, Gamification & Soutenance (2.5 semaines)

**Objectif :** Déployer les tableaux de bord analytiques (BI), intégrer le système de gamification, et préparer la soutenance.

> 💡 **Logique fonctionnelle :** La BI et la gamification exploitent toutes les deux l'historique complet des données générées par l'application. La dernière phase est dédiée à l'analyse, au rendu final et à l'assurance qualité.

### Backlog Sprint 6

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| | **📊 Business Intelligence (Admin)** | | | |
| S6-01 | **📊 BI — Dashboard analytique** : Graphiques interactifs (Recharts), tendances | Aziz | 13 | BI |
| S6-02 | **📊 BI — Performance Formateurs** : Classement, taux de réussite | Aziz | 5 | BI |
| S6-03 | **📊 BI — Analyse Financière & Métriques** : Revenus, abandons, inscriptions | Aziz | 8 | BI |
| S6-04 | **📊 API BI Analytics** : Endpoint d'agrégation de données | Khalil | 8 | Backend |
| | **🏆 Gamification** | | | |
| S6-05 | **🏆 Service Gamification & Modèles** : XP, streaks, achievements Prisma | Khalil | 8 | Backend |
| S6-06 | **🏆 API Routes Gamification** : Profile, Leaderboard, Check-streak | Khalil | 5 | Backend |
| S6-07 | **🏆 LeaderboardWidget & Page** : Classement étudiant et profil détaillé | Khalil | 8 | Frontend |
| S6-08 | **🏆 Intégration XP & Notifications** : Attribution auto, événements Socket.IO | Khalil | 8 | Fullstack |
| | **📞 Centre d'aide & Optimisation** | | | |
| S6-09 | **Centre d'aide & SupportHelper** : FAQ, formulaire, icône flottante | Khalil | 5 | Frontend |
| S6-10 | **ThemeContext & Responsive Design** : Mode sombre, tests mobile/tablette | Khalil | 5 | Frontend |
| S6-11 | **Optimisation Performance** : lazy loading, code splitting, memo() | Khalil | 5 | Frontend |
| S6-12 | **Bug Fixes & Sécurité** : Rate limiting, inputs, robustesse | Khalil | 5 | Fullstack |
| | **🎓 Clôture & Soutenance** | | | |
| S6-13 | **Seed de données complet** : Script de génération de données de test | Khalil | 5 | Backend |
| S6-14 | **Tests intégration & Nettoyage** : E2E tests, clean-up | Binôme | 8 | DevOps |
| S6-15 | **Rapport & Soutenance** : Rédaction, slides, démo live | Binôme | 13 | DevOps |

**Total Sprint 6 : 109 SP**

---

## 📊 Résumé Global

| Sprint | Durée | Story Points | Focus Principal |
|--------|-------|-------------|-----------------|
| Sprint 0 | 2 sem. | 41 SP | Analyse, conception, architecture |
| Sprint 1 | 2 sem. | 49 SP | Espace Visiteur & Authentification |
| Sprint 2 | 2 sem. | 81 SP | Espace Administrateur & Inscriptions |
| Sprint 3 | 2.5 sem. | 121 SP | Cours, Sessions Live & Profils |
| Sprint 4 | 2.5 sem. | 86 SP | Évaluations, Quiz & IA |
| Sprint 5 | 2 sem. | 42 SP | Messagerie, Notifications & Supervision |
| Sprint 6 | 2.5 sem. | 109 SP | BI, Gamification, Polissage & Soutenance |
| **TOTAL** | **~15.5 sem.** | **529 SP** | |

---

## 🔄 Flux Fonctionnel par Sprint

```
Sprint 0 : Conception & Architecture
    ↓
Sprint 1 : [Visiteur] Découverte de la plateforme → Authentification de base
    ↓
Sprint 2 : [Admin & Étudiant] Admin structure les classes/utilisateurs → Étudiant finalise inscription/paiement
    ↓
Sprint 3 : [Pédagogie] Formateur crée les cours & anime les sessions live → Étudiant consulte et progresse
    ↓
Sprint 4 : [Évaluations & IA] Quiz + Test de placement assistés par l'IA → Chatbot & Recommandations
    ↓
Sprint 5 : [Communication] Messagerie bidirectionnelle → Notifications & Supervision Admin
    ↓
Sprint 6 : [Analyse & Finition] BI Analytics → Gamification → Optimisations → Rapport PFE & Soutenance
```

---

## 🧠 Fonctionnalités IA (Résumé)

| # | Fonctionnalité | Technologie | Sprint |
|---|---------------|------------|--------|
| 1 | **Génération de Quiz depuis PDF** — Upload → extraction texte → QCM | Groq / LLaMA 3.3 70B | Sprint 4 |
| 2 | **Génération de Tests de Placement depuis PDF** | Groq / LLaMA 3.3 70B | Sprint 4 |
| 3 | **EduBot** — Chatbot pédagogique contextuel avec SSE streaming | Groq / LLaMA 3.3 70B | Sprint 4 |
| 4 | **Recommandations personnalisées** — Analyse profil → suggestions IA | Groq / LLaMA 3.3 70B | Sprint 4 |
| 5 | **Extraction de texte PDF** — Service partagé pour IA | pdf-parse | Sprint 4 |

---

## 🔧 Stack Technique Complète

### Frontend
- React 19 + TypeScript + Vite
- Tailwind CSS (design system custom)
- Framer Motion (animations)
- Lucide React (icônes)
- React Router DOM v7
- React Hot Toast (notifications)
- Recharts (graphiques BI)

### Backend
- Node.js + Express + TypeScript
- Prisma ORM (28 modèles)
- PostgreSQL (Neon Cloud)
- Socket.IO (temps réel)
- JWT + bcrypt (authentification)
- Multer (upload fichiers)
- Nodemailer (emails)
- Stripe SDK (paiements)
- Groq SDK + LLaMA 3.3 70B (IA)

### Outils
- Git / GitHub (versioning)
- VS Code (éditeur)
- Postman (tests API)
- Prisma Studio (admin BDD)
- Trello (gestion SCRUM)

---

## 📝 Comment utiliser dans Trello

1. **Créer un tableau** : "EDU PLUS Academy — PFE"
2. **Créer des listes** pour chaque sprint : "Sprint 0", "Sprint 1", ..., "Sprint 6"
3. **Créer des cartes** depuis chaque ligne de backlog ci-dessus
4. **Ajouter les labels** selon le tableau de couleurs
5. **Ajouter les membres** (Khalil / Aziz) sur chaque carte
6. **Ajouter les Story Points** en Power-Up ou dans le titre `[5 SP]`
7. **Déplacer les cartes** vers "En cours" → "Terminé" au fil du développement
8. **Listes supplémentaires recommandées** : "À faire", "En cours", "Review", "Terminé", "Bloqué"

  # │ AI Feature                                                                                   │ Where                                │
----│──────────────────────────────────────────────────────────────────────────────────────────────│──────────────────────────────────────│
  1 │ EduBot Chatbot — Context-aware AI tutor with SSE streaming, course context + student         │ FloatingChatbot.tsx +                │
    │ progress                                                                                     │ aiChat.controller.ts                 │
  2 │ AI Quiz Generation from PDF — Trainers upload PDF → LLaMA generates MCQ                      │ TrainerQuizManagement +              │
    │                                                                                              │ quiz.controller.ts                   │
  3 │ AI Placement Test Generation from PDF — Admin uploads PDF → AI generates language test       │ TestManagement +                     │
    │ questions                                                                                    │ placementTest.controller.ts          │
  4 │ AI Personalized Recommendations — Analyzes profile (progress, quiz, weak/strong areas) → 5   │ StudentDashboard +                   │
    │ recommendation types                                                                         │ user.controller.ts                   │
  5 │ PDF Text Extraction — Shared service powering both quiz & test generation                    │ aiService.ts                         │                                                  │ aiChat.controller.ts                 │
│ 2   │ AI Quiz Generation from PDF — Trainers upload PDF → LLaMA generates MCQ                      │ TrainerQuizManagement +              │
│     │                                                                                              │ quiz.controller.ts                   │
│ 3   │ AI Placement Test Generation from PDF — Admin uploads PDF → AI generates language test       │ TestManagement +                     │
│     │ questions                                                                                    │ placementTest.controller.ts          │
│ 4   │ AI Personalized Recommendations — Analyzes profile (progress, quiz, weak/strong areas) → 5   │ StudentDashboard +                   │
│     │ recommendation types                                                                         │ user.controller.ts                   │
│ 5   │ PDF Text Extraction — Shared service powering both quiz & test generation                    │ aiService.ts