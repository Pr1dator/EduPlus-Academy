# 📘 EduPlus Academy - Documentation Complète et Technique

## 1. Introduction : Qu'est-ce que EduPlus Academy ?

**Pour faire simple :**
Imaginez EduPlus Academy comme une **université numérique intelligente**.
C'est un lieu où deux types de personnes se rencontrent :
1.  ceux qui veulent transmettre leur savoir (**Formateurs**)
2.  ceux qui veulent apprendre (**Étudiants**).

Contrairement à une simple chaîne YouTube, EduPlus ne se contente pas de montrer des vidéos. C'est une plateforme complète qui gère l'inscription des élèves, l'organisation des cours en chapitres, le suivi de la progression (ex: "Tu as fini 30% du cours"), et la sécurité des données.

---

## 2. Les Acteurs du Système (Qui fait quoi ?)

Il y a 3 rôles principaux dans l'application :

### 🎓 L'Étudiant (The Learner)
- **Son but** : Acquérir de nouvelles compétences.
- **Ce qu'il peut faire** :
    - Créer un compte sécurisé.
    - Explorer le catalogue de cours.
    - S'inscrire à une formation.
    - Regarder les leçons (vidéos, textes).
    - Voir sa barre de progression avancer à chaque leçon terminée.

### 👨‍🏫 Le Formateur (The Instructor)
- **Son but** : Créer et vendre ses connaissances.
- **Ce qu'il peut faire** :
    - Accéder à un "Studio de Création".
    - Créer un cours (Titre, Description, Prix).
    - Ajouter des chapitres et des leçons.
    - Suivre combien d'élèves sont inscrits.

### 🛡️ L'Administrateur (The Guardian)
- **Son but** : Veiller au bon fonctionnement de la plateforme.
- **Ce qu'il peut faire** : Modérer le contenu, gérer les utilisateurs, voir les statistiques globales (Rôle invisible pour l'instant mais prévu dans l'architecture).

---

## 3. Visite Guidée des Fonctionnalités (Comment ça marche ?)

Voici le parcours typique d'un utilisateur sur EduPlus :

### A. La Vitrine (Landing Page)
C'est la première chose que l'on voit. Une page web moderne, rapide et animée qui présente la plateforme.
- **Pourquoi c'est important ?** : C'est la première impression "Premium". Les animations fluides rassurent sur la qualité du service.

### B. L'Entrée Sécurisée (Authentification)
L'utilisateur clique sur "S'inscrire". Une fenêtre (Pop-up) s'ouvre.
- Il choisit son camp : **Étudiant** ou **Formateur**.
- Il entre son email et un mot de passe.
- **Ce qui se passe "Magiquement"** : Le système vérifie que l'email n'existe pas déjà, crypte le mot de passe (pour qu'il soit illisible même par nous), et crée le compte.

### C. Le Tableau de Bord (Dashboard)
Une fois connecté, l'utilisateur arrive dans son espace personnel.
- **Dashboard Étudiant** : Il voit "Mes Cours", "Ma Progression". C'est son bureau de travail.
- **Dashboard Formateur** : Il voit "Créer un nouveau cours", "Mes Étudiants". C'est sa salle des profs.

---

## 4. 🔬 Plongée Technique (Sous le Capot)

C'est ici que nous expliquons la magie technique. Comment tout cela fonctionne-t-il vraiment ?

L'application est divisée en deux grandes parties qui discutent ensemble : le **Frontend** (ce qu'on voit) et le **Backend** (ce qui gère les données).

### 🎨 Le Frontend : React.js (L'Architecte Visuel)
C'est la partie qui tourne dans le navigateur (Chrome, Firefox) de l'utilisateur.

#### 1. React et les Composants
Au lieu d'écrire une page géante, nous construisons des "briques" Lego appelées **Composants**.
- *Exemple* : Le bouton "Se connecter" est un composant. La barre de navigation est un composant.
- **Pourquoi ?** : Si on veut changer la couleur de tous les boutons du site, on modifie juste la brique "Bouton", et tout le site se met à jour instantanément.

#### 2. Les Hooks (Les Super-pouvoirs de React)
Nous utilisons des fonctions spéciales appelées "Hooks" pour donner vie aux pages :
- **`useState` (La Mémoire à court terme)** : Permet à la page de se "souvenir" de choses.
    - *Exemple* : Quand tu tapes ton email dans le formulaire, `useState` retient chaque lettre que tu tapes. Sans ça, le champ resterait vide.
- **`useEffect` (L'Effet Domino)** : Permet de déclencher une action quand quelque chose change.
    - *Exemple* : "Dès que la page charge (`useEffect`), va chercher la liste des cours".

#### 3. Le Context API (Le "Cloud" de l'App)
Pour éviter de se passer les informations de main en main (ce qui est fastidieux), nous utilisons un **Context**.
- **AuthContext** : C'est une bulle globale qui englobe toute l'application. Elle contient l'info : "Qui est connecté ?".
- N'importe quel bouton, n'importe où dans l'app, peut demander au Context : "Hey, est-ce que l'utilisateur est connecté ?" et s'adapter (afficher "Mon Profil" ou "Se connecter").

#### 4. Axios (Le Facteur)
Axios est la librairie qui permet au Frontend de parler au Backend.
- C'est lui qui envoie la lettre : "Tiens, voici l'email et le mot de passe de l'utilisateur, vérifie-les stp".

---

### 🧠 Le Backend : Node.js & Express (Le Cerveau)
C'est le serveur, l'ordinateur central qui tourne 24h/24. Il ne montre rien, il calcule et répond aux questions du Frontend.

#### 1. Express (Le Chef de Gare)
Express reçoit toutes les demandes (les requêtes).
- Si le Frontend demande `/login`, Express dirige la demande vers le bureau des vérifications d'identité.
- Si le Frontend demande `/courses`, Express dirige vers la bibliothèque.

#### 2. Les Middlewares (La Sécurité)
Avant de traiter une demande, elle passe par des sas de sécurité.
- **CORS** : "Est-ce que cette demande vient bien de notre site web autorisé ?"
- **Helmet** : "Mettons des casques de protection sur nos données pour éviter les virus".

### 🗄️ La Base de Données : PostgreSQL & Prisma (La Mémoire Longue Durée)

#### 1. PostgreSQL (Le Coffre-Fort)
C'est là que sont stockées les vraies informations. C'est un tableau géant ultra-sécurisé et organisé.
- Table `User` : ID, Email, Mot de passe (crypté), Rôle.
- Table `Course` : Titre, Prix, Auteur.
- Table `Enrollment` : Qui suit quel cours ?

#### 2. Prisma (Le Traducteur Intelligent)
PostgreSQL parle une langue complexe appelée SQL (`SELECT * FROM users WHERE...`).
Nos développeurs parlent TypeScript (JavaScript amélioré).
**Prisma est l'interprète.**
- Le développeur écrit : `prisma.user.create()` (Créer un utilisateur).
- Prisma traduit en SQL pour la base de données.
- **Avantage énorme** : Prisma connaît notre structure par coeur. Si on essaie de demander l'âge d'un utilisateur alors qu'on n'a pas enregistré d'âge, Prisma nous arrête AVANT même qu'on lance l'app. C'est la **Type Safety**.

---

## 5. Le Grand Cycle : Exemple Concret d'une Inscription

Pour bien comprendre comment tout est lié, suivons une inscription pas à pas :

1.  **L'Action (Frontend)** : Alice clique sur "S'inscrire", remplit le formulaire et valide.
2.  **L'Envoi (Axios)** : Le Frontend envoie un paquet de données (JSON) contenant `{ email: "alice@test.com", password: "123" }` à l'adresse du serveur.
3.  **La Réception (Express)** : Le serveur reçoit le paquet sur la route `/api/auth/register`.
4.  **La Logique (Controller)** :
    - Le contrôleur demande à **Prisma** : "Est-ce qu'il y a déjà quelqu'un avec cet email ?"
    - Prisma interroge **PostgreSQL**. PostgreSQL répond "Non".
    - Le contrôleur crypte le mot de passe ("123" devient "a8$kL9...").
    - Le contrôleur dit à Prisma : "Crée cet utilisateur".
5.  **L'Enregistrement (PostgreSQL)** : La base de données inscrit Alice dans ses registres indélébiles.
6.  **La Confirmation (Réponse)** :
    - Le serveur crée un **Token (JWT)** (un badge d'accès numérique).
    - Il renvoie ce badge au Frontend.
7.  **Le Final (AuthContext)** :
    - Le Frontend reçoit le badge.
    - Il le stocke dans la poche du navigateur (`localStorage`).
    - Il change l'affichage : "Bienvenue Alice !".

---

## 6. État d'Avancement (Où en sommes-nous ?)

✅ **Architecture** : Le Frontend et le Backend sont en place et communiquent parfaitement.
✅ **Design** : L'interface est moderne, animée et "Premium".
✅ **Base de Données** : La structure est solide et prête à accueillir des millions de données.
✅ **Authentification** : Le système d'inscription et de connexion est 100% fonctionnel et sécurisé.

**Prochaine étape** : Remplir les Dashboards avec les vrais cours créés par les formateurs.
