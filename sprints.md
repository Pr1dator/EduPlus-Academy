# 📋 SPRINTS — EDU PLUS Academy (PFE 2024/2025)

> **Projet :** Plateforme Web E-Learning EDU PLUS Academy
> **Équipe :** Ahmed Khalil LOUKIL (Génie Logiciel) & Mohamed Aziz MASRI (BI / Informatique de Gestion)
> **Méthodologie :** SCRUM — 6 Sprints + Sprint 0
> **Durée totale :** ~16 semaines

---

## 🏷️ Labels Trello recommandés

| Label | Couleur | Usage |
|-------|---------|-------|
| `Frontend` | 🔵 Bleu | Composants React / UI |
| `Backend` | 🟢 Vert | API Express / Prisma |
| `IA` | 🟣 Violet | Groq / LLaMA 3.3 |
| `BI` | 🟠 Orange | Business Intelligence |
| `Real-time` | 🔴 Rouge | Socket.IO / Jitsi |
| `DevOps` | ⚫ Noir | Config, déploiement |
| `Bug` | 🟡 Jaune | Corrections |

---

## 📌 Sprint 0 — Analyse & Conception (2 semaines)

**Objectif :** Spécifier les besoins, concevoir l'architecture et modéliser la base de données.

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
| S0-11 | Identification des KPIs Business Intelligence (taux de réussite, revenus, abandons, performance formateurs) | Aziz | 3 | BI |

**Total Sprint 0 : 41 SP**

---

## 🚀 Sprint 1 — Landing Page, Authentification & Inscription (2 semaines)

**Objectif :** Créer la vitrine du site et le flux complet d'inscription multi-étapes avec sélection de packs.

### Backlog Sprint 1

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| S1-01 | **Landing Page — Hero Section** : Animation Aurora, titre accrocheur, CTA d'inscription | Khalil | 5 | Frontend |
| S1-02 | **Landing Page — Sections** : Ecosystem, Features (SpotlightCard), StrategicInsights, ExperienceSection, LiveClasses, Testimonials, CTA | Khalil | 8 | Frontend |
| S1-03 | **Landing Page — HeroCarousel** : Carrousel d'images/slides en page d'accueil | Khalil | 3 | Frontend |
| S1-04 | **Navbar & Footer** : Navigation responsive, liens, informations de contact, réseaux sociaux | Khalil | 3 | Frontend |
| S1-05 | **Page Packs** : Affichage des packs disponibles (Primaire, Collège, Secondaire, Langues) avec prix | Khalil | 5 | Frontend |
| S1-06 | **Page Offres** : Affichage des offres promotionnelles avec cartes interactives | Khalil | 3 | Frontend |
| S1-07 | **Page À Propos** : Présentation de l'équipe et de la mission EduPlus | Khalil | 2 | Frontend |
| S1-08 | **Modal d'authentification** : Login/Register avec sélection de rôle (Étudiant bleu / Formateur jaune), validation des champs | Khalil | 5 | Frontend |
| S1-09 | **API Authentification** : POST /auth/register (bcrypt), POST /auth/login (JWT), middleware authenticateToken | Khalil | 8 | Backend |
| S1-10 | **Page d'inscription multi-étapes** : Étape 1 (Profil) → Étape 2 (Sélection de packs) → Étape 3 (Succès) avec animations Framer Motion | Khalil | 8 | Frontend |
| S1-11 | **Sélection de packs** : Interface de choix Individuel/Groupe, calcul du prix total, sélection multiple | Khalil | 5 | Frontend |
| S1-12 | **API Packs & Niveaux** : CRUD packs, CRUD niveaux, API souscription | Khalil | 5 | Backend |
| S1-13 | **Vérification email** : Envoi de code par Nodemailer, page VerifyPage, validation du code | Khalil | 5 | Backend |
| S1-14 | **Système de paiement — RIB** : Upload de preuve de paiement, vérification manuelle admin | Khalil | 3 | Backend |
| S1-15 | **Système de paiement — Stripe** : Création de session Checkout, webhook de confirmation, auto-vérification | Khalil | 8 | Backend |
| S1-16 | **ProtectedRoute** : HOC de protection des routes par rôle (STUDENT, TRAINER, ADMIN) | Khalil | 2 | Frontend |
| S1-17 | **Auto-assignation aux groupes** : Après paiement, assignation automatique à un groupe (partagé ou individuel) avec gestion de capacité | Khalil | 5 | Backend |

**Total Sprint 1 : 83 SP**

---

## 📚 Sprint 2 — Espace Étudiant & Consultation de Cours (2 semaines)

**Objectif :** Construire le tableau de bord étudiant, la consultation de cours multimédia, et le suivi de progression.

### Backlog Sprint 2

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| S2-01 | **DashboardLayout** : Sidebar responsive (drawer mobile, fixe desktop), Header avec avatar et menu utilisateur, click-outside-to-close | Khalil | 5 | Frontend |
| S2-02 | **Sidebar** : Navigation par sections (Accueil, Cours, Progression, Quiz, Messages, Sessions Live, Notifications), badge compteur, lien paramètres | Khalil | 5 | Frontend |
| S2-03 | **Dashboard Étudiant — Vue d'ensemble** : KPIs (cours actifs, progression, quiz passés), cours récents, prochaines sessions, notifications récentes | Khalil | 8 | Frontend |
| S2-04 | **API Dashboard Étudiant** : Endpoint agrégé /users/student-dashboard (stats, cours, progression, sessions, quiz) | Khalil | 8 | Backend |
| S2-05 | **Page Consultation de Cours** : Lecteur vidéo HTML5, lecteur PDF intégré, lecteur audio, curriculum en accordéon, bouton "Chapitre suivant", suivi de progression par leçon | Khalil | 13 | Frontend |
| S2-06 | **API Cours Étudiant** : GET /courses (filtrage par pack/niveau/groupe/langue), GET /courses/:id avec modules et leçons, POST /lessons/:id/complete | Khalil | 8 | Backend |
| S2-07 | **VerificationGate** : Composant wrapper qui vérifie isVerified + isPaymentVerified avant d'afficher le dashboard | Khalil | 3 | Frontend |
| S2-08 | **PacksDiscoveryModal** : Modal de découverte de nouveaux packs depuis le dashboard | Khalil | 3 | Frontend |
| S2-09 | **SubscriptionModal** : Affichage détaillé des abonnements actifs de l'étudiant | Khalil | 3 | Frontend |
| S2-10 | **Page Progression** : Visualisation de la progression par cours (barres de progression, statistiques, leçons complétées vs total) | Khalil | 5 | Frontend |
| S2-11 | **Page Abonnements** : Liste des abonnements avec statut (ACTIVE, PENDING, EXPIRED), détails du pack | Khalil | 3 | Frontend |
| S2-12 | **Page Profil (Shared)** : Modification du profil, avatar, changement de mot de passe, informations personnelles | Khalil | 5 | Frontend |
| S2-13 | **API Profil Utilisateur** : GET/PUT /users/profile, upload photo, changement mot de passe | Khalil | 5 | Backend |
| S2-14 | **Système d'upload multimédia** : Multer middleware pour vidéo, PDF, audio — backend storage avec URL publique | Khalil | 5 | Backend |

**Total Sprint 2 : 79 SP**

---

## 🎓 Sprint 3 — Espace Formateur, Création de Cours & Quiz (2.5 semaines)

**Objectif :** Permettre aux formateurs de créer des cours multimédias, gérer leurs classes et créer des quiz avec génération IA.

### Backlog Sprint 3

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| S3-01 | **Dashboard Formateur — Vue d'ensemble** : KPIs (étudiants, cours, sessions live), graphiques, derniers inscrits | Khalil | 5 | Frontend |
| S3-02 | **API Dashboard Formateur** : Endpoint /trainers/dashboard-stats (stats agrégées par spécialisation) | Khalil | 5 | Backend |
| S3-03 | **CourseManagementLanding** : Page d'accueil de gestion par spécialisation (matière/langue), navigation par "missions" | Khalil | 8 | Frontend |
| S3-04 | **API TrainerCourseContext** : Endpoint /trainers/course-context (spécialisations, groupes, niveaux filtrés) | Khalil | 5 | Backend |
| S3-05 | **CourseManagement** : Liste des cours filtrée par contexte (matière, niveau, langue), recherche, tri, statistiques par cours | Khalil | 8 | Frontend |
| S3-06 | **CourseCreator** : Formulaire de création de cours avec upload vidéo/PDF/audio par leçon, modules drag-and-drop, publication | Khalil | 13 | Frontend |
| S3-07 | **API CRUD Cours complet** : POST/PUT/DELETE /courses, gestion des modules et leçons, upload fichiers, publication/brouillon | Khalil | 8 | Backend |
| S3-08 | **TrainerSpecialization** : Système d'affectation formateur ↔ matière ↔ groupes (académique + langues) | Khalil | 5 | Backend |
| S3-09 | **StudentMonitoring** : Page de suivi des étudiants par le formateur (progression, quiz, activité) | Khalil | 5 | Frontend |
| S3-10 | **TrainerQuizManagement** : Interface CRUD quiz (titre, durée, groupe, cours associé), gestion des questions | Khalil | 8 | Frontend |
| S3-11 | **API Quiz CRUD** : Endpoints trainers quiz (create, update, delete, publish), questions CRUD | Khalil | 5 | Backend |
| S3-12 | **🤖 Génération IA de Quiz depuis PDF** : Upload PDF → extraction texte → Groq/LLaMA 3.3 génère les QCM → insertion automatique | Khalil | 8 | IA |
| S3-13 | **Page Quiz Étudiant** : Affichage question par question, timer, feedback immédiat, écran de résultats | Khalil | 8 | Frontend |
| S3-14 | **API Quiz Étudiant** : GET student quizzes (par groupes/cours), GET quiz detail, POST submit quiz, analytics | Khalil | 5 | Backend |
| S3-15 | **Quiz Analytics Formateur** : Statistiques détaillées par quiz (taux de réussite, distribution des scores, questions difficiles) | Khalil | 5 | Frontend |

**Total Sprint 3 : 101 SP**

---

## 💬 Sprint 4 — Messagerie Temps Réel, Sessions Live & IA (2.5 semaines)

**Objectif :** Implémenter la communication en temps réel, les sessions vidéo et les fonctionnalités d'intelligence artificielle.

### Backlog Sprint 4

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| S4-01 | **Initialisation Socket.IO** : Serveur Socket.IO avec auth JWT, rooms personnelles/rôle/groupe/pack, typing indicators | Khalil | 8 | Real-time |
| S4-02 | **SocketContext (Frontend)** : Provider React pour connexion Socket.IO persistante avec gestion de reconnexion | Khalil | 5 | Real-time |
| S4-03 | **Page Messages** : Interface master-detail (liste contacts + conversation), responsive mobile/desktop, transitions animées | Khalil | 8 | Frontend |
| S4-04 | **API Messagerie** : CRUD conversations (1-to-1 étudiant ↔ formateur), envoi/réception de messages, émission Socket.IO en temps réel | Khalil | 8 | Backend |
| S4-05 | **Sessions Live Formateur** : Créer/planifier/démarrer/terminer des sessions vidéo par groupe, enregistrement URL | Khalil | 8 | Frontend |
| S4-06 | **Sessions Live Étudiant** : Liste des sessions (à venir, en direct, terminées), rejoindre une session en cours | Khalil | 5 | Frontend |
| S4-07 | **Intégration Jitsi Meet** : Composant JitsiRoom avec SDK, toolbar différenciée formateur/étudiant, auto-config | Khalil | 8 | Real-time |
| S4-08 | **API Sessions Live** : CRUD sessions, démarrage/fin, enregistrement, notifications automatiques groupe/pack | Khalil | 5 | Backend |
| S4-09 | **🤖 Chatbot IA (EduBot)** : Interface flottante, sélecteur de cours, streaming SSE des réponses, historique | Khalil | 8 | IA |
| S4-10 | **🤖 API EduBot** : Groq/LLaMA 3.3 70B avec contexte du cours + progression étudiant, streaming SSE, sauvegarde historique en BDD | Khalil | 8 | IA |
| S4-11 | **🤖 Recommandations IA personnalisées** : Analyse du profil étudiant (progression, quiz, forces/faiblesses) → recommandations (REVIEW, ADVANCE, EXPLORE, PRACTICE, UPGRADE) | Khalil | 8 | IA |
| S4-12 | **API Recommandations IA** : Endpoint /users/recommendations avec collecte automatique du profil et appel Groq | Khalil | 5 | Backend |
| S4-13 | **Test de Placement Linguistique** : Page LanguageTest avec QCM, timer, résultats, auto-assignation au niveau (A1→C2) | Khalil | 8 | Frontend |
| S4-14 | **API Test de Placement** : Soumission, calcul du niveau, auto-création de niveaux manquants, assignation au groupe langue | Khalil | 8 | Backend |
| S4-15 | **🤖 Génération IA de Tests de Placement depuis PDF** : Upload PDF → AI génère les questions adaptées au niveau | Khalil | 5 | IA |

**Total Sprint 4 : 105 SP**

---

## 🛡️ Sprint 5 — Administration & Business Intelligence (2.5 semaines)

**Objectif :** Construire le tableau de bord administrateur complet et le module Business Intelligence.

### Backlog Sprint 5

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| S5-01 | **AdminDashboard** : Layout admin avec navigation entre tous les modules (Overview, Users, Classes, Cours, Tests, Paiements, BI, Notifications, Profil) | Khalil | 5 | Frontend |
| S5-02 | **AdminOverview** : KPIs globaux (étudiants, formateurs, cours, revenus), cartes animées | Khalil | 5 | Frontend |
| S5-03 | **API Admin Stats** : Endpoint /admin/stats avec compteurs agrégés | Khalil | 3 | Backend |
| S5-04 | **Gestion des Utilisateurs** : Tableau CRUD (créer, modifier, supprimer) étudiants et formateurs, filtres par rôle/statut, recherche | Khalil | 8 | Frontend |
| S5-05 | **API Admin Users** : CRUD complet utilisateurs, gestion des spécialisations formateur, assignation groupes | Khalil | 8 | Backend |
| S5-06 | **Gestion des Classes (ClassManagement)** : Gestion des groupes par niveau/pack, création/modification/suppression, assignation étudiants, support groupes individuels, badges visuels | Khalil | 13 | Frontend |
| S5-07 | **Gestion des Cours (Admin)** : Vue admin de tous les cours, filtres, statistiques | Khalil | 5 | Frontend |
| S5-08 | **Gestion des Tests de Placement** : CRUD tests par langue, gestion des questions, publication, import IA | Khalil | 8 | Frontend |
| S5-09 | **Gestion des Paiements** : Tableau des abonnements avec statut (PENDING/ACTIVE/EXPIRED), vérification manuelle, approbation | Khalil | 5 | Frontend |
| S5-10 | **API Admin Paiements** : Gestion des souscriptions, approbation RIB, vérification Stripe | Khalil | 5 | Backend |
| S5-11 | **Système de Notifications Admin** : Création de notifications ciblées (ALL, STUDENTS, TRAINERS, GROUP, PACK), historique, statistiques de lecture | Khalil | 8 | Frontend |
| S5-12 | **Centre de Notifications Utilisateur** : Page de gestion des notifications reçues, marquer lu, masquer, restaurer | Khalil | 5 | Frontend |
| S5-13 | **API Notifications complète** : CRUD, émission Socket.IO ciblée, compteur non-lu, read/hide/restore | Khalil | 8 | Backend |
| S5-14 | **📊 Business Intelligence — Dashboard analytique** : KPIs avancés, graphiques interactifs (Recharts), tendances temporelles | Aziz | 13 | BI |
| S5-15 | **📊 BI — Performance Formateurs** : Classement, nombre de cours, taux de réussite moyen, étudiants par formateur | Aziz | 5 | BI |
| S5-16 | **📊 BI — Analyse Financière** : Revenus par pack/période, distribution des méthodes de paiement, prévisions | Aziz | 8 | BI |
| S5-17 | **📊 BI — Métriques Étudiants** : Taux d'inscription, vérification, progression moyenne, abandons, répartition par niveau | Aziz | 5 | BI |
| S5-18 | **📊 API BI Analytics** : Endpoint /admin/bi-analytics avec toutes les métriques agrégées depuis PostgreSQL | Khalil | 8 | Backend |
| S5-19 | **Profil Admin** : Page de gestion du profil administrateur | Khalil | 3 | Frontend |

**Total Sprint 5 : 128 SP**

---

## ✨ Sprint 6 — Gamification, Centre d'aide, Polissage & Optimisation (2 semaines)

**Objectif :** Intégrer le système de gamification (XP, niveaux, badges, classement), le centre d'aide, optimiser les performances, corriger les bugs et préparer la soutenance.

### Backlog Sprint 6

| ID | User Story / Tâche | Assigné | SP | Label |
|----|---------------------|---------|-----|-------|
| S6-01 | **🏆 Gamification — Backend Service** : gamificationService.ts (XP, niveaux, streaks, achievements), 16 achievements, 6 niveaux (Débutant → Maître) | Khalil | 8 | Backend |
| S6-02 | **🏆 Gamification — API Routes** : GET /gamification/profile, GET /gamification/leaderboard, POST /gamification/check-streak | Khalil | 5 | Backend |
| S6-03 | **🏆 Gamification — Modèles Prisma** : UserGamification (XP, streaks, stats), Achievement (16 badges), UserAchievement (déverrouillages) | Khalil | 5 | Backend |
| S6-04 | **🏆 LeaderboardWidget** : Widget classement dans le dashboard étudiant avec avatars, XP, niveaux, badges animés | Khalil | 5 | Frontend |
| S6-05 | **🏆 LeaderboardPage** : Page complète classement avec filtres (global/groupe), recherche, pagination, profil détaillé | Khalil | 8 | Frontend |
| S6-06 | **🏆 Intégration XP automatique** : Attribution d'XP sur completion de leçon, cours, quiz. Vérification et unlock de badges automatiques | Khalil | 5 | Backend |
| S6-07 | **🏆 Notifications gamification temps réel** : Socket.IO events pour XP gagné, badge débloqué, level up | Khalil | 3 | Real-time |
| S6-08 | **📞 Centre d'aide (SupportSection)** : FAQ interactive, informations de contact, formulaire de réclamation | Khalil | 5 | Frontend |
| S6-09 | **📞 SupportHelper flottant** : Icône d'aide flottante sur les pages publiques, intégration dans le menu profil dashboard | Khalil | 3 | Frontend |
| S6-10 | **ThemeContext** : Support dark/light mode avec persistance localStorage | Khalil | 3 | Frontend |
| S6-11 | **Responsive Design** : Vérification et correction de toutes les pages sur mobile/tablette/desktop | Khalil | 5 | Frontend |
| S6-12 | **Optimisation Performance Frontend** : memo(), useCallback, lazy loading, code splitting | Khalil | 5 | Frontend |
| S6-13 | **Seed de données complet** : Script de seed avec 20 étudiants, 4 formateurs, 12 cours, gamification profiles, achievements, quiz, sessions, notifications | Khalil | 5 | Backend |
| S6-14 | **Fix category/language normalization** : Unification Language/Langues, FRENCH/Français dans tout le backend | Khalil | 3 | Bug |
| S6-15 | **Fix CourseManagement reload** : useRef pour callback, inline spinner, cache des données | Khalil | 3 | Bug |
| S6-16 | **Auth robustesse** : Vérification d'existence utilisateur dans authMiddleware + gamificationService pour prévenir les FK violations | Khalil | 3 | Backend |
| S6-17 | **Nettoyage de code** : Suppression des console.log debug, imports inutilisés, fichiers temporaires | Binôme | 3 | DevOps |
| S6-18 | **Sécurité** : Validation des inputs, protection CORS, rate limiting, sanitization | Khalil | 5 | Backend |
| S6-19 | **Tests d'intégration** : Vérification end-to-end de tous les flux (inscription → cours → quiz → progression → gamification) | Binôme | 8 | DevOps |
| S6-20 | **Rédaction du rapport PFE** : Suivant le format ISIMA (6 chapitres + annexes) | Binôme | 8 | DevOps |
| S6-21 | **Préparation de la soutenance** : Slides, démo live, scénarios de test | Binôme | 5 | DevOps |

**Total Sprint 6 : 108 SP**

---

## 📊 Résumé Global

| Sprint | Durée | Story Points | Focus Principal |
|--------|-------|-------------|-----------------|
| Sprint 0 | 2 sem. | 41 SP | Analyse, conception, architecture |
| Sprint 1 | 2 sem. | 83 SP | Landing page, Auth, Inscription, Paiement |
| Sprint 2 | 2 sem. | 79 SP | Dashboard étudiant, Cours, Progression |
| Sprint 3 | 2.5 sem. | 101 SP | Formateur, Cours CRUD, Quiz, IA Quiz |
| Sprint 4 | 2.5 sem. | 105 SP | Messagerie, Live, Chatbot IA, Tests placement |
| Sprint 5 | 2.5 sem. | 128 SP | Administration, BI, Notifications |
| Sprint 6 | 2 sem. | 108 SP | Gamification, Centre d'aide, Polish, Tests, Rapport |
| **TOTAL** | **~15.5 sem.** | **645 SP** | |

---

## 🧠 Fonctionnalités IA (Résumé)

| # | Fonctionnalité | Technologie | Sprint |
|---|---------------|------------|--------|
| 1 | **EduBot** — Chatbot pédagogique contextuel avec SSE streaming | Groq / LLaMA 3.3 70B | Sprint 4 |
| 2 | **Génération de Quiz depuis PDF** — Upload → extraction texte → QCM | Groq / LLaMA 3.3 70B | Sprint 3 |
| 3 | **Génération de Tests de Placement depuis PDF** | Groq / LLaMA 3.3 70B | Sprint 4 |
| 4 | **Recommandations personnalisées** — Analyse profil → suggestions IA | Groq / LLaMA 3.3 70B | Sprint 4 |
| 5 | **Extraction de texte PDF** — Service partagé pour IA | pdf-parse | Sprint 3 |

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
- Prisma 7 ORM (28 modèles)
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

 #   │ AI Feature                                                                                   │ Where                                │
├─────┼──────────────────────────────────────────────────────────────────────────────────────────────┼──────────────────────────────────────┤
│ 1   │ EduBot Chatbot — Context-aware AI tutor with SSE streaming, course context + student         │ FloatingChatbot.tsx +                │
│     │ progress                                                                                     │ aiChat.controller.ts                 │
│ 2   │ AI Quiz Generation from PDF — Trainers upload PDF → LLaMA generates MCQ                      │ TrainerQuizManagement +              │
│     │                                                                                              │ quiz.controller.ts                   │
│ 3   │ AI Placement Test Generation from PDF — Admin uploads PDF → AI generates language test       │ TestManagement +                     │
│     │ questions                                                                                    │ placementTest.controller.ts          │
│ 4   │ AI Personalized Recommendations — Analyzes profile (progress, quiz, weak/strong areas) → 5   │ StudentDashboard +                   │
│     │ recommendation types                                                                         │ user.controller.ts                   │
│ 5   │ PDF Text Extraction — Shared service powering both quiz & test generation                    │ aiService.ts    