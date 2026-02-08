# Pourquoi ces choix techniques ? (Technical Rationale)

Ce document explique les décisions architecturales et le choix des bibliothèques utilisées dans le projet EduPlus Academy pour t'aider à comprendre l'importance de chaque pièce.

---

## 🏗️ Architecture Backend (Node.js & Express)

### Pourquoi **TypeScript** au lieu de JavaScript ?
TypeScript ajoute une couche de "sécurité". Il nous permet de définir le format des objets (interfaces). Si tu essaies d'utiliser une donnée qui n'existe pas, l'éditeur te le signalera immédiatement avant même que tu ne lances le code. C'est indispensable pour éviter les bugs en production.

### Pourquoi **Express** ?
C'est le framework le plus populaire pour Node.js. Il est léger, rapide et possède une immense communauté. Presque tous les problèmes que tu rencontreras ont déjà une solution documentée avec Express.

### Pourquoi **Helmet** ?
**Helmet** est un garde du corps pour ton API. Il configure automatiquement des en-têtes de sécurité HTTP pour protéger ton serveur contre des attaques courantes (comme le Cross-Site Scripting ou le détournement de clic). C'est une "bonne pratique" de base en cybersécurité.

### Pourquoi **CORS** ?
Par défaut, ton navigateur bloque les demandes entre deux domaines différents (ex: ton front sur le port 5173 et ton back sur le port 5000). Le package **CORS** permet au backend de dire : *"J'ai confiance en cette adresse frontend, laisse-la passer"*.

### Pourquoi **Morgan** ?
C'est ton journal de bord (logger). À chaque fois qu'une requête arrive, **Morgan** l'affiche dans ton terminal. Sans lui, tu serais dans le noir complet si une erreur survient, car tu ne saurais pas quelle route a été appelée.

### Pourquoi **Dotenv** ?
On ne met jamais d'informations sensibles (mots de passe, clés secrètes) directement dans le code. **Dotenv** nous permet de les stocker dans un fichier caché `.env` qui n'est pas partagé sur GitHub.

---

## 🎨 Architecture Frontend (React)

### Pourquoi **Vite** ?
Vite est le successeur moderne de "Create React App". Il est incroyablement plus rapide pour démarrer le projet et pour voir tes modifications en temps réel (Hot Module Replacement).

### Pourquoi **Tailwind CSS** ?
Au lieu d'écrire de longs fichiers CSS compliqués, Tailwind permet de styliser les éléments directement dans le HTML avec des classes utilitaires (ex: `p-4` pour padding). Cela rend le design cohérent, responsive et très facile à modifier.

### Pourquoi **Framer Motion** ?
Pour qu'une application soit "Premium", elle doit être fluide. Framer Motion permet de créer des animations complexes (entrées, sorties, transitions de pages) avec très peu de code, tout en étant optimisé pour la performance.

### Pourquoi **Lucide React** ?
C'est une bibliothèque d'icônes vectorielles très légère. Les icônes sont essentielles pour l'expérience utilisateur car elles permettent de comprendre une action (ex: une loupe pour "rechercher") sans avoir à lire.

---

## 📂 Organisation des dossiers

### Pourquoi séparer **Routes** et **Contrôleurs** ?
C'est ce qu'on appelle la "Séparation des préoccupations".
- **Routes** : Gère l'adresse (URL) et la méthode (GET/POST).
- **Contrôleurs** : Gère la logique (le "quoi faire").
Si ton application devient géante, tu sauras exactement où aller sans avoir un fichier de 3000 lignes.
