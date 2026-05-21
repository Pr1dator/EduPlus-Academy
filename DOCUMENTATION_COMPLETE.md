# EduPlus Academy — Documentation Complète du Projet PFE

---

## Table des Matières

1. [Vue d'Ensemble du Projet](#1-vue-densemble-du-projet)
2. [Architecture Générale](#2-architecture-générale)
3. [Stack Technique](#3-stack-technique)
4. [Base de Données (Prisma / PostgreSQL)](#4-base-de-données-prisma--postgresql)
5. [Backend (Express / TypeScript)](#5-backend-express--typescript)
6. [Frontend (React / Vite / Tailwind)](#6-frontend-react--vite--tailwind)
7. [Système d'Authentification](#7-système-dauthentification)
8. [Rôles et Permissions](#8-rôles-et-permissions)
9. [Système de Packs et Abonnements](#9-système-de-packs-et-abonnements)
10. [Gestion des Cours](#10-gestion-des-cours)
11. [Quiz et Examens](#11-quiz-et-examens)
12. [Tests de Niveau (Placement Tests)](#12-tests-de-niveau-placement-tests)
13. [Chat en Temps Réel](#13-chat-en-temps-réel)
14. [Chat IA (AI Chatbot)](#14-chat-ia-ai-chatbot)
15. [Sessions Live (Jitsi)](#15-sessions-live-jitsi)
16. [Gamification](#16-gamification)
17. [Notifications](#17-notifications)
18. [Upload de Fichiers](#18-upload-de-fichiers)
19. [Groupes et Affectation](#19-groupes-et-affectation)
20. [Paiements et Abonnements](#20-paiements-et-abonnements)
21. [Dashboard Admin / Business Intelligence](#21-dashboard-admin--business-intelligence)
22. [Composants Frontend Clés](#22-composants-frontend-clés)
23. [Routing et Navigation](#23-routing-et-navigation)
24. [Sécurité](#24-sécurité)
25. [Bonnes Pratiques et Conventions](#25-bonnes-pratiques-et-conventions)
26. [Commandes de Développement](#26-commandes-de-développement)
27. [Problèmes Connus et Gotchas](#27-problèmes-connus-et-gotchas)

---

## 1. Vue d'Ensemble du Projet

EduPlus Academy est une plateforme éducative tunisienne (centre de soutien scolaire) en ligne. C'est un projet **PFE (Projet de Fin d'Études)** qui permet à trois types d'utilisateurs d'interagir :

- **Étudiants (Students)** : S'inscrire, choisir des niveaux, souscrire à des packs de cours, suivre des cours en ligne, passer des quiz, participer à des sessions live, chatter avec leurs camarades et formateurs, et suivre leur progression.
- **Formateurs (Trainers)** : Créer et gérer des cours, créer des quiz, suivre les étudiants, animer des sessions live.
- **Administrateurs (Admins)** : Gérer les utilisateurs, les cours, les inscriptions, les abonnements, les classes/groupes, et consulter des analytics (BI).

Le projet est organisé en **monorepo** avec deux sous-projets :
- `backend/` : API REST Express avec Prisma ORM et PostgreSQL
- `PFE/` : Application frontend React avec Vite et Tailwind CSS

---

## 2. Architecture Générale

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (PFE/)                        │
│  React 19 + TypeScript + Vite + Tailwind CSS v4             │
│  Pages, Components, Context, Services                       │
│  Port 5173 (dev)                                            │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP (Axios)
                       │ WebSocket (Socket.IO client)
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend (backend/)                      │
│  Express 4 + TypeScript                                      │
│  Controllers, Routes, Middleware, Lib                        │
│  Port 5000                                                   │
└──────────────────────┬──────────────────────────────────────┘
                       │ Prisma ORM
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   PostgreSQL Database                        │
│  Tables: User, Level, Pack, Course, Module, Lesson,         │
│  Subscription, Group, Quiz, Question, ChatMessage,          │
│  Notification, LiveSession, GamificationProfile, etc.       │
└─────────────────────────────────────────────────────────────┘
```

**Flux de données principal :**
1. L'utilisateur interagit avec l'interface React
2. Les appels API passent par Axios avec le token JWT dans le header `Authorization: Bearer <token>`
3. Les contrôleurs Express valident l'authentification (middleware) et exécutent la logique métier
4. Les données sont persistées via Prisma ORM dans PostgreSQL
5. Les événements temps réel (messages, notifications, gamification) passent par Socket.IO

---

## 3. Stack Technique

### Backend (`backend/`)
| Technologie | Version/Usage |
|---|---|
| **Node.js** | Runtime JavaScript |
| **Express** 4 | Framework HTTP |
| **TypeScript** | Langage typé |
| **Prisma** 7 | ORM (Object-Relational Mapping) |
| **PostgreSQL** | Base de données relationnelle |
| **JWT** (`jsonwebtoken`) | Authentification par tokens |
| **bcrypt** | Hachage de mots de passe |
| **Socket.IO** | Communication temps réel |
| **Multer** | Upload de fichiers |
| **Helmet** | Sécurité HTTP headers |
| **Morgan** | Logging HTTP |
| **CORS** | Cross-Origin Resource Sharing |
| **OpenAI SDK** | Chat IA (optionnel) |
| **Stripe SDK** | Paiements en ligne (optionnel) |

### Frontend (`PFE/`)
| Technologie | Version/Usage |
|---|---|
| **React** 19 | Bibliothèque UI |
| **TypeScript** | Langage typé |
| **Vite** | Build tool / dev server |
| **Tailwind CSS** v4 | Framework CSS utilitaire |
| **Framer Motion** | Animations et transitions |
| **React Router** v7 | Routage client |
| **Axios** | Client HTTP |
| **Lucide React** | Icônes SVG |
| **Socket.IO Client** | Connexion WebSocket |
| **Jitsi Meet** | Sessions live vidéo |

---

## 4. Base de Données (Prisma / PostgreSQL)

### Fichier clé : `backend/prisma/schema.prisma`

Le schéma Prisma définit ~20 modèles. Voici les principaux :

### 4.1 Modèle User
```prisma
model User {
  id              Int       @id @default(autoincrement())
  email           String    @unique
  password        String
  fullName        String
  role            Role      @default(STUDENT)  // STUDENT | TRAINER | ADMIN
  phone           String?
  avatar          String?
  isVerified      Boolean   @default(false)
  verificationToken String?
  
  // Relations
  subscriptions   Subscription[]
  groups          Group[]
  quizAttempts    QuizAttempt[]
  chatMessages    ChatMessage[]
  notifications   Notification[]
  gamification    GamificationProfile?
  liveSessions    LiveSession[]
  conversations   ConversationParticipant[]
  
  // ... autres champs (bio, specializations, etc.)
}
```

**Points importants :**
- `role` est une énumération (`Role`) : `STUDENT`, `TRAINER`, `ADMIN`
- `password` contient le hash bcrypt, jamais le mot de passe en clair
- `isVerified` et `verificationToken` gèrent la vérification par email (mockée pour l'instant)
- Les relations sont définies pour tous les modèles liés

### 4.2 Modèle Level
```prisma
model Level {
  id          Int      @id @default(autoincrement())
  name        String   @unique  // ex: "1ère Année", "2ème Année", "ANGLAIS A1", "BAC Math"
  packs       Pack[]
  groups      Group[]
  courses     Course[]
}
```

Les `Level` représentent les niveaux scolaires ou niveaux de langue. Un étudiant choisit un niveau à l'inscription.

### 4.3 Modèle Pack
```prisma
model Pack {
  id             Int       @id @default(autoincrement())
  name           String    // ex: "Mathématiques", "Physique", "Anglais"
  description    String?
  category       String    // "Scientifique", "Littéraire", "Langues", etc.
  price          Float
  originalPrice  Float?
  durationMonths Int       // Durée en mois
  isActive       Boolean   @default(true)
  
  levelId        Int
  level          Level     @relation(fields: [levelId], references: [id])
  
  subscriptions  Subscription[]
  groups         Group[]
  courses        Course[]
}
```

**Concept clé :** Un Pack est lié à un Level. Un étudiant souscrit à un Pack pour un Level spécifique. Par exemple : Pack "Mathématiques" pour le niveau "BAC Math".

### 4.4 Modèle Course, Module, Lesson
```prisma
model Course {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  image       String?
  price       Float    @default(0)
  levelId     Int
  level       Level    @relation(fields: [levelId], references: [id])
  packId      Int     // Le pack auquel ce cours appartient
  pack        Pack     @relation(fields: [packId], references: [id])
  modules     Module[]
  quizzes     Quiz[]
}

model Module {
  id        Int      @id @default(autoincrement())
  title     String
  order     Int
  courseId   Int
  course    Course   @relation(fields: [courseId], references: [id])
  lessons   Lesson[]
}

model Lesson {
  id        Int      @id @default(autoincrement())
  title     String
  content   String   // Contenu HTML / Markdown
  videoUrl  String?
  duration  Int?
  order     Int
  moduleId   Int
  module    Module   @relation(fields: [moduleId], references: [id])
}
```

Structure hiérarchique : **Level → Pack → Course → Module → Lesson**

### 4.5 Modèle Subscription
```prisma
model Subscription {
  id          Int      @id @default(autoincrement())
  status      String   @default("PENDING")  // PENDING | ACTIVE | REJECTED
  type        String   @default("GROUP")    // GROUP | INDIVIDUAL
  paymentMethod String? // CC | RIB
  paymentProof String?  // URL du fichier uploadé
  startDate   DateTime @default(now())
  endDate     DateTime?
  
  userId      Int
  user        User     @relation(fields: [userId], references: [id])
  packId      Int
  pack        Pack     @relation(fields: [packId], references: [id])
}
```

### 4.6 Modèle Group
```prisma
model Group {
  id           Int      @id @default(autoincrement())
  name         String
  capacity     Int      @default(10)
  isIndividual Boolean  @default(false)
  
  levelId      Int
  level        Level    @relation(fields: [levelId], references: [id])
  packId       Int?
  pack         Pack?    @relation(fields: [packId], references: [id])
  trainerId    Int?
  trainer      User?    @relation("TrainerGroups", fields: [trainerId], references: [id])
  
  students     User[]   // Relation many-to-many via GroupStudent (table implicite)
  
  @@unique([name, levelId, packId])
}
```

**Important :** Un groupe lie un Level ET un Pack. La contrainte `@@unique([name, levelId, packId])` garantit qu'il n'y a pas de doublons. Les groupes sont soit collectifs (`isIndividual: false`) soit individuels (un seul étudiant, cours particulier).

### 4.7 Modèle Quiz et Question
```prisma
model Quiz {
  id          Int      @id @default(autoincrement())
  title       String
  description String?
  duration    Int      // Durée en minutes
  type        QuizType @default(EXAM) // EXAM | QUIZ | PLACEMENT
  startTime   DateTime?
  endTime     DateTime?
  
  courseId    Int?
  course      Course?  @relation(fields: [courseId], references: [id])
  groupId     Int?
  group       Group?   @relation(fields: [groupId], references: [id])
  
  questions   Question[]
  attempts    QuizAttempt[]
}

model Question {
  id           Int    @id @default(autoincrement())
  questionText String
  options      String[]  // Tableau de strings JSON
  correctOption Int      // Index de la bonne réponse
  order        Int?
  
  quizId       Int
  quiz         Quiz   @relation(fields: [quizId], references: [id])
}
```

### 4.8 Modèle GamificationProfile
```prisma
model GamificationProfile {
  id            Int     @id @default(autoincrement())
  points        Int     @default(0)
  level         Int     @default(1)
  currentStreak Int     @default(0)
  longestStreak Int     @default(0)
  lastActiveDate DateTime?
  
  userId        Int     @unique
  user          User    @relation(fields: [userId], references: [id])
}
```

### 4.9 Autres Modèles
- **ChatMessage** : Messages entre utilisateurs avec `conversationId`
- **Conversation** / **ConversationParticipant** : Conversations de groupe/privées
- **Notification** : Notifications avec `type` (COURSE, LIVE, SYSTEM, GENERAL)
- **LiveSession** : Sessions Jitsi avec `groupId`, `trainerId`, statut (SCHEDULED, LIVE, ENDED)
- **QuizAttempt** : Tentatives de quiz avec score et réponses
- **PlacementTest** / **PlacementQuestion** : Tests de niveau de langue

---

## 5. Backend (Express / TypeScript)

### 5.1 Structure des fichiers

```
backend/
├── prisma/
│   ├── schema.prisma          # Schéma de la base de données
│   ├── seed.ts                # Script de seed (données initiales)
│   ├── read.md                # Documentation Prisma
│   └── prisma.config.ts       # Configuration Prisma
├── src/
│   ├── app.ts                 # Configuration Express (middlewares, routes)
│   ├── index.ts               # Point d'entrée (démarrage serveur HTTP + Socket.IO)
│   ├── socket.ts              # Configuration Socket.IO (events temps réel)
│   ├── controllers/           # Logique métier (20 fichiers)
│   ├── routes/                # Définitions de routes Express (17 fichiers)
│   ├── middleware/
│   │   └── auth.middleware.ts  # Middleware JWT + rôles
│   └── lib/
│       ├── prisma.ts           # Instance Prisma client (singleton)
│       ├── aiService.ts        # Service OpenAI pour le chat IA
│       ├── emailService.ts     # Service d'envoi d'emails (mocké)
│       ├── gamificationService.ts # Logique de points/streaks
│       ├── groupAssignment.ts  # Logique d'affectation aux groupes
│       ├── paymentUtils.ts     # Utilitaires de paiement (Stripe, RIB)
│       ├── courseFilterUtils.ts # Filtrage et recherche de cours
│       └── categoryUtils.ts    # Catégorisation des cours
├── uploads/                    # Fichiers uploadés (images, PDF, vidéos, audio)
├── package.json
└── tsconfig.json
```

### 5.2 Point d'entrée (`index.ts` et `app.ts`)

**`index.ts`** démarre le serveur :
1. Importe `app` depuis `app.ts`
2. Crée un serveur HTTP avec `http.createServer(app)`
3. Initialise Socket.IO avec `initSocket(httpServer)`
4. Écoute sur le port défini par `process.env.PORT || 5000`

**`app.ts`** configure Express :
```typescript
// Middlewares globaux
app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes montées sous /api
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/packs', packRoutes);
app.use('/api/levels', levelRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/live', liveRoutes);
app.use('/api/trainer', trainerRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/tests', placementTestRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai-chat', aiChatRoutes);

// Fichiers statiques
app.use('/uploads', express.static('uploads'));

// Gestion des erreurs
app.use((err, req, res, next) => { ... });
```

### 5.3 Socket.IO (`socket.ts`)

Le serveur Socket.IO gère :
- **Connexion** : Authentification via token JWT dans `auth.token`
- **Rejoindre une room** : `join_conversation` (pour le chat)
- **Nouveau message** : `send_message` → émet `new_message` à la room
- **Déconnexion** : Nettoie les rooms

Les événements émis par le serveur :
- `new_message` : Nouveau message dans une conversation
- `new_notification` : Nouvelle notification
- `gamification_update` : Mise à jour des points/streaks
- `unread_count_update` : Mise à jour du compteur de messages non lus

### 5.4 Middleware d'authentification (`auth.middleware.ts`)

```typescript
// authMiddleware : Vérifie le token JWT
// Ajoute req.user = { userId, role } à la requête
const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ status: 'error', message: 'Token manquant' });
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    req.user = { userId: decoded.userId, role: decoded.role };
    next();
  } catch {
    return res.status(401).json({ status: 'error', message: 'Token invalide' });
  }
};

// adminMiddleware : Vérifie que le rôle est ADMIN
const adminMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ message: 'Accès refusé' });
  next();
};
```

Le type `AuthRequest` étend `Request` avec `user?: { userId: number; role: string }`.

### 5.5 Contrôleurs (20 fichiers)

| Contrôleur | Fichier | Responsabilités principales |
|---|---|---|
| **auth.controller** | `auth.controller.ts` | Register, Login, VerifyEmail, ForgotPassword, ResetPassword |
| **user.controller** | `user.controller.ts` | Profile (GET/PATCH), StudentStats, Progression, ChangePassword, AllUsers (admin) |
| **admin.controller** | `admin.controller.ts` | DashboardStats, BI Stats, CreateUser, AdvancedUpdateUser |
| **adminUser.controller** | `adminUser.controller.ts` | Gestion avancée des utilisateurs admin |
| **course.controller** | `course.controller.ts` | CRUD cours, modules, leçons, meta (niveaux/packs), filtrage |
| **pack.controller** | `pack.controller.ts` | CRUD packs, filtres par niveau/catégorie |
| **level.controller** | `level.controller.ts` | CRUD niveaux |
| **subscription.controller** | `subscription.controller.ts` | CRUD abonnements, statuts, proof |
| **payment.controller** | `payment.controller.ts` | Stripe checkout, RIB verification (mock) |
| **quiz.controller** | `quiz.controller.ts` | CRUD quiz/questions, génération IA depuis PDF, soumission/notation, analytics |
| **chat.controller** | `chat.controller.ts` | Conversations, messages, participants, collègues |
| **aiChat.controller** | `aiChat.controller.ts` | Streaming messages IA, historique, context courses |
| **notification.controller** | `notification.controller.ts` | CRUD notifications, marquer comme lu, masquer/restaurer |
| **gamification.controller** | `gamification.controller.ts` | Profil gamification (points, streak), leaderboard |
| **live.controller** | `live.controller.ts` | Sessions live, Jitsi tokens, enregistrement |
| **placementTest.controller** | `placementTest.controller.ts` | Tests de niveau (CRUD, questions, soumission, import PDF) |
| **trainer.controller** | `trainer.controller.ts` | Dashboard stats formateur, suivi étudiants, context cours |
| **upload.controller** | `upload.controller.ts` | Upload fichiers (images, PDF, vidéos, audio) |
| **studentStats.controller** | `studentStats.controller.ts` | Statistiques étudiant |
| **profile.controller** | `profile.controller.ts` | Gestion du profil |

### 5.6 Pattern des controllers

Tous les controllers suivent le même pattern asynchrone :

```typescript
export const getSomething = async (req: AuthRequest, res: Response) => {
  try {
    const data = await prisma.model.findMany({ ... });
    res.status(200).json({
      status: 'success',
      data: data
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Erreur lors de la récupération'
    });
  }
};
```

### 5.7 Routes (17 fichiers)

Toutes les routes sont montées dans `app.ts` sous `/api/<domaine>`. Chaque fichier de route :
1. Crée un `Router()` Express
2. Applique les middlewares (auth, admin, trainer)
3. Définit les endpoints avec leurs controllers
4. Exporte le router

**Exemple (`subscription.routes.ts`)** :
```typescript
router.post('/', authMiddleware, subscriptionController.createSubscription);
router.get('/', authMiddleware, adminMiddleware, subscriptionController.getAll);
router.get('/mine', authMiddleware, subscriptionController.getMySubscriptions);
router.patch('/:id/proof', authMiddleware, subscriptionController.uploadProof);
router.patch('/:id/status', authMiddleware, adminMiddleware, subscriptionController.updateStatus);
router.delete('/:id', authMiddleware, adminMiddleware, subscriptionController.deleteSubscription);
```

---

## 6. Frontend (React / Vite / Tailwind)

### 6.1 Structure des fichiers

```
PFE/src/
├── main.tsx                   # Point d'entrée React
├── App.tsx                    # Configuration des routes (React Router)
├── index.css                  # Styles globaux + Tailwind CSS
├── lib/
│   ├── api.ts                 # Instance Axios avec intercepteurs JWT
│   ├── utils.ts               # Fonctions utilitaires (timeAgo, getImageUrl, etc.)
│   └── contentHelper.ts       # Aide pour le contenu pédagogique
├── types/
│   ├── auth.ts                # Types TypeScript pour l'authentification
│   └── gamification.ts        # Types pour la gamification
├── context/
│   ├── AuthContext.tsx         # Contexte d'authentification (user, login, logout)
│   ├── ThemeContext.tsx        # Contexte de thème (dark/light)
│   ├── SocketContext.tsx       # Contexte Socket.IO
│   └── LiveSessionContext.tsx  # Contexte des sessions live Jitsi
├── services/
│   ├── adminService.ts        # Wrapper API pour l'admin
│   ├── quizService.ts         # Wrapper API pour les quiz
│   ├── testService.ts         # Wrapper API pour les tests de niveau
│   └── aiChatService.ts       # Wrapper API pour le chat IA (streaming)
├── pages/
│   ├── student/               # Pages pour le rôle étudiant
│   ├── trainer/               # Pages pour le rôle formateur
│   ├── admin/                 # Pages pour le rôle administrateur
│   ├── auth/                  # Pages d'authentification
│   └── shared/                # Pages partagées
├── components/
│   ├── dashboard/             # Layout du dashboard (Sidebar, DashboardLayout)
│   ├── home/                  # Composants de la page d'accueil
│   ├── layout/                # Layout public (Navbar, Footer)
│   ├── auth/                  # Composants d'auth (AuthModal, ProtectedRoute)
│   ├── live/                  # Composants live (JitsiRoom)
│   ├── shared/                # Composants réutilisables
│   ├── bits/                  # Effets visuels (Aurora, Prism, ShinyText, SpotlightCard)
│   ├── debug/                 # Débogage (DebugTrainerContext)
│   └── course/                # Composants de cours
```

### 6.2 Point d'entrée (`main.tsx`)

```typescript
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <SocketProvider>
        <AuthProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AuthProvider>
      </SocketProvider>
    </ThemeProvider>
  </React.StrictMode>
);
```

L'ordre des providers est important : `ThemeProvider` → `SocketProvider` → `AuthProvider` → `BrowserRouter` → `App`.

### 6.3 Routing (`App.tsx`)

Le routage est géré avec **React Router v7** et le layout imbriqué :

```typescript
<Routes>
  {/* Routes publiques */}
  <Route path="/" element={<LandingPage />} />
  <Route path="/offers" element={<OffersPage />} />
  <Route path="/packs" element={<PacksPage />} />
  <Route path="/about" element={<AboutPage />} />
  
  {/* Routes d'authentification */}
  <Route path="/signup" element={<SignupPage />} />
  <Route path="/auth/packs" element={<PackSelection />} />
  <Route path="/verify" element={<VerifyPage />} />
  
  {/* Routes protégées */}
  <Route element={<ProtectedRoute />}>
    {/* Routes étudiant */}
    <Route element={<StudentLayout />}>
      <Route path="/student-dashboard" element={<StudentDashboard />} />
      <Route path="/student-courses" element={<CourseConsultation />} />
      ...
    </Route>
    
    {/* Routes formateur */}
    <Route element={<TrainerLayout />}>
      <Route path="/trainer-dashboard" element={<TrainerDashboard />} />
      ...
    </Route>
    
    {/* Routes admin */}
    <Route element={<AdminLayout />}>
      <Route path="/admin" element={<AdminDashboard />} />
      ...
    </Route>
    
    {/* Routes partagées */}
    <Route path="/profile" element={<ProfilePage />} />
    <Route path="/messages" element={<MessagesPage />} />
    <Route path="/notifications" element={<NotificationCenter />} />
  </Route>
</Routes>
```

### 6.4 Client API (`lib/api.ts`)

```typescript
const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur REQUÊTE : ajoute le token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur RÉPONSE : gère les erreurs 401 (redirection login)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);
```

### 6.5 Contexte d'Authentification (`AuthContext.tsx`)

Le contexte `AuthContext` fournit :
- `user` : L'utilisateur connecté (ou null)
- `login(email, password)` : Authentification
- `register(data)` : Inscription
- `logout()` : Déconnexion
- `refreshUser()` : Recharger les données utilisateur
- `loading` : État de chargement

**Fonctionnement :**
1. Au démarrage, le contexte vérifie si un token existe dans `localStorage`
2. Si oui, il appelle `GET /users/profile` pour charger les données utilisateur
3. `login()` et `register()` stockent le token dans `localStorage` et mettent à jour `user`
4. `logout()` supprime le token et réinitialise `user`

**Gestion des erreurs :** Si le profile fetch échoue (token expiré), le token est supprimé et l'utilisateur est redirigé.

---

## 7. Système d'Authentification

### 7.1 Inscription (`POST /api/auth/register`)

1. Validation des champs (email, password, fullName, role, levelId)
2. Vérification : l'email n'existe pas déjà
3. Hachage du mot de passe avec bcrypt (saltRounds: 12)
4. Création de l'utilisateur dans la base
5. Création d'un profil GamificationProfile pour l'étudiant
6. Affectation automatique à un groupe (via `groupAssignment.ts`)
   - Cherche un groupe existant pour le niveau qui n'est pas plein
   - Si trouvé : ajoute l'étudiant au groupe
   - Sinon : crée un nouveau groupe
7. Génération d'un token JWT
8. Retour du token et des données utilisateur

**⚠️ Problème connu :** Le register/login retournent l'objet utilisateur complet **incluant le mot de passe hashé**. Il faudrait le stripper comme le fait `getProfile`.

### 7.2 Connexion (`POST /api/auth/login`)

1. Recherche de l'utilisateur par email
2. Comparaison du mot de passe avec bcrypt
3. Génération d'un token JWT (expire : 7 jours)
4. Retour du token et des données utilisateur

### 7.3 JWT (JSON Web Token)

```typescript
const token = jwt.sign(
  { userId: user.id, role: user.role },
  process.env.JWT_SECRET || 'fallback_secret',
  { expiresIn: '7d' }
);
```

Le token contient : `userId`, `role`. Il est signé avec une clé secrète (fallback hardcodé en dev).

### 7.4 Vérification d'email

- **Mockée** : Aucun email n'est réellement envoyé
- `POST /api/auth/verify-email` : Vérifie le token de vérification
- `POST /api/auth/forgot-password` / `reset-password` : Existent mais sont mockés

---

## 8. Rôles et Permissions

### 8.1 Les 3 Rôles

| Rôle | Code | Description |
|---|---|---|
| **Étudiant** | `STUDENT` | Accède aux cours, quiz, live, chat, voit sa progression |
| **Formateur** | `TRAINER` | Crée et gère les cours/quiz, suit les étudiants |
| **Administrateur** | `ADMIN` | Gère tout (utilisateurs, abonnements, BI, notifications) |

### 8.2 Middleware de protection

- `authMiddleware` : Vérifie que l'utilisateur a un token valide (utilisé sur presque toutes les routes)
- `adminMiddleware` : Vérifie que le rôle est `ADMIN` (utilisé sur les routes admin)
- `trainerOnly` (dans `trainer.routes.ts`) : Vérifie que le rôle est `TRAINER` ou `ADMIN`

### 8.3 Pages par rôle

| Route | Rôle | Page |
|---|---|---|
| `/student-dashboard` | STUDENT | StudentDashboard |
| `/student-courses` | STUDENT | CourseConsultation |
| `/trainer-dashboard` | TRAINER | TrainerDashboard |
| `/trainer/courses` | TRAINER | CourseManagement |
| `/admin` | ADMIN | AdminDashboard |
| `/admin/users` | ADMIN | Users |
| `/profile` | Tous | ProfilePage |
| `/messages` | Tous | MessagesPage |

---

## 9. Système de Packs et Abonnements

### 9.1 Concept

Un **Pack** est une matière/discipline liée à un niveau. Exemples :
- Niveau "BAC Math" → Pack "Mathématiques", Pack "Physique", Pack "SVT"
- Niveau "ANGLAIS A1" → Pack "Anglais Général"

Un étudiant souscrit à un pack via un abonnement (Subscription).

### 9.2 Types d'abonnement

- `GROUP` : Cours en groupe (collectif). L'étudiant est affecté à un groupe existant.
- `INDIVIDUAL` : Cours particulier. Un groupe individuel est créé.

### 9.3 Méthodes de paiement

- `CC` : Carte bancaire (via Stripe - Intégration via Stripe Checkout Session)
- `RIB` : Virement bancaire. L'étudiant upload un reçu (PDF/image) comme preuve

### 9.4 Statuts d'abonnement

- `PENDING` : En attente de validation (surtout pour RIB)
- `ACTIVE` : Abonnement actif
- `REJECTED` : Rejeté (par l'admin)
- `CANCELLED` : Annulé

### 9.5 Flux d'abonnement

```
1. Étudiant choisit un pack → Ouvre SubscriptionModal
2. Choix du type : GROUP ou INDIVIDUAL
3. Choix du paiement : CC ou RIB
4. API POST /subscriptions → crée l'abonnement (status: PENDING)
5a. Si CC : Redirection vers Stripe Checkout → webhook confirme → status: ACTIVE
5b. Si RIB : Upload du reçu → API PATCH /subscriptions/:id/proof → admin valide → status: ACTIVE
6. L'étudiant est affecté au groupe approprié (via groupAssignment)
```

---

## 10. Gestion des Cours

### 10.1 Structure hiérarchique

```
Level (Niveau scolaire)
  └── Pack (Matière)
       └── Course (Cours)
            └── Module (Module)
                 └── Lesson (Leçon)
```

### 10.2 CRUD des Cours

- **Admin** : Crée/modifie/supprime des cours, modules, leçons
- **Formateur** : Crée/modifie/supprime ses propres cours
- **Étudiant** : Consulte les cours auxquels il a accès via ses abonnements

### 10.3 API Endpoints

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/courses` | Liste des cours (avec filtres : levelId, packId, category) |
| GET | `/api/courses/:id` | Détail d'un cours (avec modules et leçons) |
| POST | `/api/courses` | Créer un cours |
| PUT | `/api/courses/:id` | Modifier un cours |
| DELETE | `/api/courses/:id` | Supprimer un cours |
| GET | `/api/courses/meta/all` | Metadata (niveaux, packs) pour les formulaires |

**⚠️ Bug connu :** `GET /meta/all` est enregistré APRÈS `GET /:id`. Express matche `/meta/all` comme `/:id` avec `id='meta'`. Il faut déplacer `/meta/all` AVANT `/:id`.

**⚠️ Sécurité :** Les routes de mutation (`POST /`, `PUT /:id`, `DELETE /:id`) n'ont pas de `authMiddleware` — n'importe qui peut modifier les cours.

### 10.4 Consultation Étudiant

La page `CourseConsultation.tsx` permet à l'étudiant de :
1. Voir la liste de ses packs souscrits
2. Naviguer dans les cours d'un pack
3. Voir les modules et leçons
4. Consulter le contenu des leçons

---

## 11. Quiz et Examens

### 11.1 Types de Quiz

- `EXAM` : Examen noté avec temps limité
- `QUIZ` : Quiz d'entraînement
- `PLACEMENT` : Test de placement (géré séparément)

### 11.2 Création (Formateur)

Le formateur peut :
1. Créer un quiz (titre, description, durée)
2. Ajouter/modifier/supprimer des questions (texte, options, bonne réponse)
3. **Générer des questions depuis un PDF** via OpenAI (upload PDF → extraction IA → création automatique de questions)
4. Assigner un quiz à un groupe ou à un cours
5. Voir les analytics des quiz (taux de réussite, distribution des notes)

### 11.3 Passage (Étudiant)

1. L'étudiant voit les quiz disponibles dans ses cours/groupes
2. Il démarre un quiz → le timer commence
3. Il répond aux questions une par une
4. Soumission → notation automatique
5. Résultat avec score, bonnes/mauvaises réponses

### 11.4 API Quiz

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/quizzes` | Liste des quiz (formateur) |
| POST | `/api/quizzes` | Créer un quiz |
| GET | `/api/quizzes/:id` | Détail d'un quiz |
| POST | `/api/quizzes/:id/questions` | Ajouter une question |
| PUT | `/api/quizzes/questions/:id` | Modifier une question |
| DELETE | `/api/quizzes/questions/:id` | Supprimer une question |
| POST | `/api/quizzes/:id/generate` | Générer des questions depuis PDF |
| GET | `/api/quizzes/student/list` | Quiz disponibles pour l'étudiant |
| GET | `/api/quizzes/student/course/:id` | Quiz d'un cours spécifique |
| GET | `/api/quizzes/student/:id` | Détail d'un quiz (pour l'étudiant) |
| POST | `/api/quizzes/student/submit` | Soumettre les réponses |
| GET | `/api/quizzes/:id/analytics` | Analytics du quiz (pour le formateur) |

---

## 12. Tests de Niveau (Placement Tests)

### 12.1 Concept

Les tests de niveau sont spécifiques aux langues (Anglais, Français, etc.). Un étudiant qui souscrit à un pack de langue peut passer un test de placement pour déterminer son niveau précis (A1, A2, B1, etc.).

### 12.2 Fonctionnement

1. **Admin** crée un test avec des questions (texte, options, bonne réponse)
2. **Admin** peut importer des questions depuis un PDF (génération IA)
3. **Étudiant** voit le test disponible après souscription à un pack de langue
4. **Étudiant** répond aux questions et soumet
5. Le score détermine son niveau de langue

### 12.3 API Placement Tests

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/tests/active` | Test actif pour l'étudiant (avec sa langue) |
| GET | `/api/tests/availability` | Vérifier si l'étudiant peut passer un test |
| POST | `/api/tests/submit` | Soumettre les réponses |
| GET | `/api/tests` | Liste des tests (admin) |
| POST | `/api/tests` | Créer un test (admin) |
| POST | `/api/tests/import/:id` | Importer des questions depuis PDF (admin) |

---

## 13. Chat en Temps Réel

### 13.1 Architecture

Le chat utilise **Socket.IO** pour les événements temps réel et des appels HTTP REST pour la persistance.

- Les messages sont stockés dans la table `ChatMessage` (via Prisma)
- Les événements temps réel passent par Socket.IO
- Les conversations peuvent être privées (2 personnes) ou de groupe

### 13.2 Fonctionnalités

- Liste des conversations
- Envoi de messages
- Messages non lus (compteur en temps réel)
- Liste des collègues (autres étudiants du même groupe ou formateurs)
- Suppression de messages

### 13.3 WebSocket Events

**Événements écoutés par le client :**
- `new_message` : Nouveau message reçu
- `unread_count_update` : Mise à jour du compteur

**Événements émis par le client :**
- `join_conversation` : Rejoindre une room
- `send_message` : Envoyer un message

---

## 14. Chat IA (AI Chatbot)

### 14.1 Concept

Un chatbot IA intégré à la plateforme, disponible pour les étudiants. Il peut :
- Répondre aux questions sur les cours
- Expliquer des concepts pédagogiques
- Avoir un contexte spécifique à un cours (l'étudiant peut sélectionner un cours)

### 14.2 Architecture de Streaming

La communication avec l'IA utilise un **flux SSE (Server-Sent Events)** via `fetch` avec `ReadableStream` :

1. Le frontend appelle `POST /api/ai-chat/message` avec `{ message, courseId }`
2. Le backend stream les tokens de réponse via SSE (`data: {...}\n\n`)
3. Le frontend lit le stream avec `response.body.getReader()` et affiche les tokens en temps réel
4. L'utilisateur voit la réponse apparaître progressivement

### 14.3 Service IA (`aiService.ts`)

Le service backend utilise l'**API OpenAI** (ou un mock) pour générer les réponses :
- Il récupère le contexte du cours si `courseId` est fourni
- Il envoie l'historique de la conversation
- Il stream la réponse token par token

### 14.4 Historique

- L'historique des conversations IA est stocké en base (table `AiChatMessage`)
- L'étudiant peut effacer son historique
- La liste des cours de l'étudiant est accessible pour contextualiser les questions

---

## 15. Sessions Live (Jitsi)

### 15.1 Concept

Les formateurs peuvent organiser des sessions live (cours en visioconférence) via **Jitsi Meet**. Les étudiants peuvent rejoindre ces sessions.

### 15.2 Fonctionnalités

- Création d'une session live (titre, groupe cible, horaire)
- Démarrage d'une session → génération d'un token Jitsi
- Participation des étudiants du groupe
- Enregistrement (début/fin)
- Sessions passées (historique)

### 15.3 API Live

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/live/groups` | Groupes du formateur |
| GET | `/api/live/sessions` | Liste des sessions |
| POST | `/api/live/sessions` | Créer une session |
| PATCH | `/api/live/sessions/:id/start` | Démarrer une session |
| PATCH | `/api/live/sessions/:id/end` | Terminer une session |
| PATCH | `/api/live/sessions/:id/recording` | Mettre à jour l'enregistrement |
| DELETE | `/api/live/sessions/:id` | Supprimer une session |

### 15.4 Interfaces Frontend

- `JitsiRoom.tsx` : Composant d'intégration Jitsi Meet (iframe)
- `PersistentLiveRoom.tsx` : Room live persistante
- `LiveSessionContext.tsx` : Contexte React pour l'état des sessions live

---

## 16. Gamification

### 16.1 Concept

Système de gamification pour motiver les étudiants :
- **Points** : Gagnés en complétant des cours, quiz, etc.
- **Streak** : Jours consécutifs d'activité
- **Niveau** : Basé sur les points accumulés
- **Leaderboard** : Classement entre étudiants

### 16.2 Fonctionnalités

- Affichage du streak dans le header (icône flamme)
- Animation quand le streak se met à jour
- Leaderboard dans une page dédiée + widget
- Mise à jour en temps réel via Socket.IO (`gamification_update`)
- Rafraîchissement manuel du streak (clic sur l'icône)

### 16.3 API Gamification

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/gamification/profile` | Profil gamification (points, streak, niveau) |
| GET | `/api/gamification/leaderboard` | Classement |

---

## 17. Notifications

### 17.1 Types de notifications

- `COURSE` : Nouveau cours disponible, contenu mis à jour
- `LIVE` : Session live imminente
- `SYSTEM` : Messages système (maintenance, etc.)
- `GENERAL` : Annonces générales

### 17.2 Fonctionnalités

- Notifications push (via le dropdown dans le header)
- Compteur de notifications non lues (en temps réel via Socket.IO)
- Marquer comme lu (individuellement ou tout)
- Masquer/Restaurer des notifications
- Création admin de notifications (target : ALL, STUDENTS, TRAINERS)

### 17.3 API Notifications

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/notifications/mine` | Mes notifications |
| GET | `/api/notifications/unread-count` | Compteur non lues |
| PATCH | `/api/notifications/read-all` | Tout marquer comme lu |
| PATCH | `/api/notifications/:id/read` | Marquer une comme lue |
| POST | `/api/notifications/:id/hide` | Masquer une notification |
| POST | `/api/notifications/:id/restore` | Restaurer une notification |
| GET | `/api/notifications` | Liste complète (admin) |
| POST | `/api/notifications` | Créer (admin) |
| DELETE | `/api/notifications/:id` | Supprimer (admin) |

---

## 18. Upload de Fichiers

### 18.1 Configuration

Multer est configuré pour uploader les fichiers dans `backend/uploads/` :
- Stockage : disque local
- Taille max : 100 MB
- Types autorisés : images (jpeg, png, webp), PDF, vidéos (mp4, webm, ogg), audio (mp3, wav, m4a, aac)

Les fichiers sont accessibles via `/uploads/<filename>`.

### 18.2 Endpoint

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/upload` | Uploader un fichier → retourne l'URL |

### 18.3 Utilisations

- Upload d'avatar
- Upload de reçu de virement (RIB)
- Upload de PDF pour génération de quiz
- Upload de supports de cours

---

## 19. Groupes et Affectation

### 19.1 Concept

Les groupes sont la structure organisationnelle qui lie étudiants, formateurs, packs et niveaux.

### 19.2 Règles d'affectation

1. Un groupe appartient à un **Level** et optionnellement à un **Pack**
2. Capacité maximale : 10 étudiants (configurable)
3. Contrainte unique : `[name, levelId, packId]`
4. Deux types :
   - **Groupes collectifs** (`isIndividual: false`) : Plusieurs étudiants
   - **Groupes individuels** (`isIndividual: true`) : Un seul étudiant (cours particulier)

### 19.3 Logique d'affectation (`groupAssignment.ts`)

Quand un étudiant s'inscrit :
1. Cherche un groupe existant pour son niveau qui n'est pas plein
2. Si trouvé : ajoute l'étudiant
3. Sinon : crée un nouveau groupe

Quand un étudiant souscrit à un pack :
1. Cherche un groupe existant pour le niveau + pack avec capacité restante
2. Si trouvé : ajoute l'étudiant
3. Si `type === 'INDIVIDUAL'` : crée un groupe individuel
4. Sinon : crée un nouveau groupe collectif

### 19.4 Interface Admin

La page `ClassManagement.tsx` permet à l'admin de :
- Voir tous les niveaux, groupes et étudiants
- Assigner/désassigner des étudiants à des groupes
- Assigner un formateur à un groupe
- Créer/supprimer des groupes
- Voir l'occupation des groupes (capacité, pourcentage)

---

## 20. Paiements et Abonnements

### 20.1 Flux de paiement

```
Étudiant clique "S'abonner"
  → SubscriptionModal (choix : GROUP/INDIVIDUAL)
  → Choix du mode de paiement (CC / RIB)
  
  Cas CC :
    → API POST /subscriptions (status: PENDING)
    → API POST /payments/create-checkout (Stripe)
    → Redirection vers Stripe Checkout
    → Stripe webhook → status: ACTIVE
    
  Cas RIB :
    → API POST /subscriptions (status: PENDING)
    → Upload du reçu → API PATCH /subscriptions/:id/proof
    → Admin valide → API PATCH /subscriptions/:id/status (→ ACTIVE)
    → Admin rejette → API PATCH /subscriptions/:id/status (→ REJECTED)
```

### 20.2 API Paiements

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/payments/create-checkout` | Créer une session Stripe Checkout |
| POST | `/api/payments/webhook` | Webhook Stripe |

### 20.3 API Abonnements

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/subscriptions` | Créer un abonnement |
| GET | `/api/subscriptions` | Liste (admin) |
| GET | `/api/subscriptions/mine` | Mes abonnements |
| PATCH | `/api/subscriptions/:id/proof` | Upload preuve de paiement |
| PATCH | `/api/subscriptions/:id/status` | Changer statut (admin) |
| DELETE | `/api/subscriptions/:id` | Supprimer (admin) |

---

## 21. Dashboard Admin / Business Intelligence

### 21.1 Dashboard Stats (`GET /api/admin/stats`)

Retourne :
- Nombre total d'étudiants, formateurs, admins
- Nombre de packs, cours, groupes
- Abonnements actifs, en attente, rejetés
- Revenus (placeholders actuellement)

### 21.2 BI Stats (`GET /api/admin/bi`)

Retourne des données d'analytics :
- **Évolution des inscriptions** (par mois)
- **Répartition par niveau** (par pack)
- **Taux de rétention** (par mois)
- **Revenus** (par mois - placeholders)

⚠️ **Données actuellement mockées/hardcodées.**

### 21.3 Pages Frontend Admin

| Page | Fichier | Description |
|---|---|---|
| Admin Dashboard | `admin/core/AdminOverview.tsx` | Vue d'ensemble avec KPIs |
| Users | `admin/users/Users.tsx` | CRUD utilisateurs |
| Courses | `admin/academic/Courses.tsx` | Gestion du catalogue |
| Classes | `admin/academic/ClassManagement.tsx` | Gestion des groupes |
| BI | `admin/analytics/BusinessIntelligence.tsx` | Analytics et graphiques |
| Payments | `admin/finance/Payments.tsx` | Gestion des inscriptions |
| Test Management | `admin/academic/TestManagement.tsx` | Tests de niveau |
| Notifications | `admin/core/Notifications.tsx` | Gestion des notifications |

---

## 22. Composants Frontend Clés

### 22.1 DashboardLayout

Composant principal qui enveloppe toutes les pages de l'espace connecté. Il fournit :
- **Sidebar** : Navigation adaptée au rôle (student/trainer/admin)
- **Header** : Profil, notifications, streak (étudiant), thème, recherche
- **Logout Modal** : Confirmation de déconnexion avec animation
- **FloatingChatbot** : Chat IA (étudiant uniquement)

### 22.2 Sidebar

Navigation latérale avec :
- Logo animé "EDU PLUS"
- Items de navigation avec icônes Lucide
- Indicateur d'item actif (animation dot)
- Badge de messages non lus
- Indicateur d'examen en cours (dot rouge animé)
- Lien vers les paramètres + déconnexion en bas

### 22.3 ProtectedRoute

Composant guard qui :
1. Vérifie si l'utilisateur est connecté (via AuthContext)
2. Si non → redirige vers la page d'accueil avec AuthModal ouverte
3. Vérifie le rôle si spécifié
4. Affiche un écran de chargement pendant la vérification

### 22.4 AuthModal

Modal d'authentification avec :
- Onglets : Connexion / Inscription
- Formulaire de connexion (email, password)
- Formulaire d'inscription (email, password, nom, téléphone, rôle, niveau)
- Gestion des erreurs

### 22.5 FloatingChatbot

Bouton flottant en bas à droite qui ouvre le chat IA. Fonctionnalités :
- Menu contextuel des cours (pour contextualiser les questions)
- Streaming des réponses en temps réel
- Historique des conversations
- Effacement de l'historique

### 22.6 Composants Bits (Effets Visuels)

| Composant | Description |
|---|---|
| `Aurora.tsx` | Effet d'aurore boréale (gradient animé) |
| `prism.tsx` | Effet de prisme |
| `ShinyText.tsx` | Texte brillant avec animation |
| `SpotlightCard.tsx` | Carte avec effet spotlight au survol |

---

## 23. Routing et Navigation

### 23.1 Architecture React Router

```
<BrowserRouter>
  <Routes>
    <Route />          ← Pages publiques (landing, offers, packs, about)
    <Route />          ← Pages d'auth (signup, verify)
    <Route element={<ProtectedRoute />}>
      <Route element={<DashboardLayout role="student" />}>
        <Route />     ← Pages étudiant
      </Route>
      <Route element={<DashboardLayout role="trainer" />}>
        <Route />     ← Pages formateur
      </Route>
      <Route element={<DashboardLayout role="admin" />}>
        <Route />     ← Pages admin
      </Route>
      <Route />       ← Pages partagées (profile, messages, notifications)
    </Route>
  </Routes>
</BrowserRouter>
```

### 23.2 Navigation dans le Dashboard

Le `DashboardLayout` reçoit `onItemClick(id, metadata?)` qui permet de naviguer entre les sections. Chaque clic sur un item de la Sidebar ou du Header appelle cette fonction qui met à jour l'état `activeItem` et affiche le contenu correspondant.

---

## 24. Sécurité

### 24.1 Mesures en place

- **Mots de passe** : Hashés avec bcrypt (saltRounds: 12)
- **Authentification** : JWT avec expiration (7 jours)
- **CORS** : Configuré pour accepter seulement l'origine du frontend
- **Helmet** : Headers HTTP de sécurité (X-Content-Type-Options, X-Frame-Options, etc.)
- **Validation des uploads** : Types MIME et extensions vérifiés

### 24.2 Points d'amélioration (sécurité)

1. **Routes de cours sans auth** : `POST /courses`, `PUT /courses/:id`, `DELETE /courses/:id` n'ont pas de middleware d'authentification
2. **Mot de passe exposé** : Les réponses d'auth retournent le hash du mot de passe
3. **JWT secret hardcodé** : `process.env.JWT_SECRET || 'your_jwt_secret'` en fallback
4. **Validation des entrées** : Aucune validation avec zod/joi/express-validator
5. **Rate limiting** : Aucun rate limiting sur les endpoints
6. **SQL Injection** : Prisma protège contre ça, mais les requêtes brutes (si ajoutées) pourraient être vulnérables
7. **XSS** : React protège, mais le contenu HTML des leçons est injecté via `dangerouslySetInnerHTML`

---

## 25. Bonnes Pratiques et Conventions

### 25.1 Code

- **TypeScript** strict partout
- **React** : Composants fonctionnels avec hooks
- **Backend** : Pattern controller (pas de service layer - logique dans les controllers)
- **Prisma** : Client singleton dans `lib/prisma.ts`
- **Axios** : Instance unique avec intercepteurs

### 25.2 Style

- **Thème sombre** (`bg-riot-obsidian`, `text-white`)
- **Couleurs** : `logo-blue`, `logo-yellow`, `logo-blue-dark`, `riot-teal`
- **Noms** : UI en français, code en anglais
- **Design** : Glassmorphism, bords arrondis (rounded-2xl, rounded-3xl), animations Framer Motion

### 25.3 Conventions

- Nommage des fichiers : `kebab-case.ts` (backend), `PascalCase.tsx` (composants React)
- Routes : `kebab-case` (ex: `/api/placement-tests`)
- API Response format : `{ status: 'success' | 'error', data: ..., message: ... }`

---

## 26. Commandes de Développement

### Backend

```bash
cd backend

# Installation
npm install

# Développement (avec hot reload)
npm run dev

# Build
npm run build

# Typecheck
npx tsc --noEmit

# Prisma
npx prisma db push          # Appliquer le schéma
npx prisma generate          # Générer le client
npx prisma db seed           # Seed les données
npx prisma studio            # Interface graphique de la base
```

### Frontend

```bash
cd PFE

# Installation
npm install

# Développement (avec hot reload Vite)
npm run dev

# Build
npm run build    # ou : tsc -b && vite build

# Typecheck
npx tsc --noEmit

# Lint
npm run lint
```

### Démarrer le projet complet

```bash
# Terminal 1 : Backend
cd backend
npm run dev

# Terminal 2 : Frontend
cd PFE
npm run dev
```

---

## 27. Problèmes Connus et Gotchas

### 27.1 Backend

| Problème | Détail |
|---|---|
| **Route /meta/all** | `course.routes.ts` : `GET /meta/all` est APRÈS `GET /:id`. Express match `/meta/all` comme `/:id` avec `id='meta'` |
| **Auth manquant** | Les routes de mutation des cours n'ont pas de `authMiddleware` |
| **Password exposé** | Les réponses login/register retournent le mot de passe hashé |
| **Chat HTTP polling** | Le chat utilise du polling (3s/10s), pas de WebSockets |
| **Paiement mocké** | Pas de vrai gateway de paiement |
| **Email mocké** | Pas de vrai service d'envoi d'emails |
| **Validation absente** | Pas de zod/joi/express-validator |
| **Rate limiting absent** | Aucune protection contre les abus |
| **class.routes.ts** | Fichier mort (jamais importé) |
| **Enrollment** | Le modèle existe mais n'a pas de controller/routes |
| **BI data** | Les données d'analytics sont hardcodées (placeholders) |
| **JWT secret hardcodé** | Fallback en dur dans `auth.middleware.ts` |

### 27.2 Frontend

| Problème | Détail |
|---|---|
| **Types `any`** | Beaucoup d'utilisations de `any` au lieu de types stricts (atténué par la config eslint) |
| **Dépendances non utilisées** | Vérifier dans `package.json` |
| **État local vs global** | Certains états pourraient bénéficier d'un passage aux contextes |
| **Responsive** | Globalement responsive mais certains composants peuvent avoir des soucis sur petits écrans |
| **Performance** | Les grosses listes (utilisateurs, étudiants) n'ont pas de virtualisation |

### 27.3 Architecture

| Problème | Détail |
|---|---|
| **Pas de service layer backend** | La logique métier est dans les controllers (mélange des responsabilités) |
| **Pas de tests** | Aucun test unitaire ou d'intégration dans le projet |
| **Pas de documentation API** | Pas d'OpenAPI/Swagger |
| **Gestion d'erreurs** | Try/catch générique, pas de classes d'erreur personnalisées |
| **Pas de caching** | Aucun cache Redis ou en mémoire |

---

## Annexe A : Structure des Réponses API Standard

Toutes les réponses API suivent ce format :

```typescript
// Succès
{
  status: 'success',
  data: { ... } | [...]  // Données retournées
}

// Erreur
{
  status: 'error',
  message: 'Description de l\'erreur'
}
```

---

## Annexe B : Variables d'Environnement

### Backend (`backend/.env`)

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DATABASE_URL="postgresql://postgres:password@localhost:5432/eduplus?schema=public"
JWT_SECRET=votre_secret_jwt
OPENAI_API_KEY=votre_cle_openai  # Optionnel, pour le chat IA
STRIPE_SECRET_KEY=votre_cle_stripe  # Optionnel, pour les paiements
```

### Frontend (`PFE/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Annexe C : Schéma Relationnel Simplifié

```
User (1) ──── (N) Subscription (N) ──── (1) Pack (N) ──── (1) Level
User (1) ──── (N) Group (N) ──── (1) Level
User (1) ──── (N) GroupStudents (N) ──── (1) Group
User (1) ──── (1) GamificationProfile
User (1) ──── (N) ChatMessage (N) ──── (1) Conversation
User (1) ──── (N) ConversationParticipant (N) ──── (1) Conversation
User (1) ──── (N) Notification
User (1) ──── (N) QuizAttempt (N) ──── (1) Quiz
User (1) ──── (N) LiveSession (N) ──── (1) Group

Group (N) ──── (1) Trainer (User)
Group (N) ──── (1) Pack

Level (1) ──── (N) Pack (1) ──── (N) Course (1) ──── (N) Module (1) ──── (N) Lesson
Course (1) ──── (N) Quiz (N) ──── (N) Question
```

---

## Annexe D : Flux d'Inscription Complet

```
1. Utilisateur visite /signup
2. Remplit le formulaire (email, password, name, phone, role, level)
3. API POST /api/auth/register
   a. Hash du mot de passe (bcrypt)
   b. Création du User en base
   c. Création du GamificationProfile (si étudiant)
   d. Affectation à un groupe (si étudiant)
   e. Génération du token JWT
4. Retour du token + user data
5. Frontend stocke le token dans localStorage
6. Mise à jour du contexte AuthContext
7. Redirection vers le dashboard approprié

Si étudiant avec pack de langue :
   → Redirection vers le test de niveau (/student-dashboard avec onglet level_test)
```

---

*Document générée le ${new Date().toLocaleDateString('fr-FR')} pour le projet EduPlus Academy PFE.*
