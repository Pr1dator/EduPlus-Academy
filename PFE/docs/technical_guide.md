# EduPlus Academy : Guide Technique & Explication du Code

Ce document explique le fonctionnement technique de la plateforme EduPlus Academy, en détaillant chaque composant et les méthodes utilisées pour créer cette expérience interactive.

## 1. Architecture Globale (App.tsx)

Le fichier `App.tsx` est le cœur de l'application. Il contient la structure principale et gère ce que l'on appelle l'"État" global de l'interface.

- **Gestion de l'État (`useState`)** : Nous utilisons `useState` pour savoir si la fenêtre de connexion (le "Modal") est affichée ou non. C'est comme un interrupteur (ON/OFF).
- **Fonction `toggleAuthModal`** : C'est une petite méthode qui permet d'actionner l'interrupteur. Elle est passée aux autres composants (comme la barre de navigation) pour qu'ils puissent ouvrir la fenêtre de connexion.
- **Mise en page** : `App.tsx` assemble toutes les pièces du puzzle (Navbar, Hero, Features, etc.) pour former la page complète.

## 2. La Fenêtre d'Authentification (AuthModal.tsx)

C'est le composant le plus interactif. Il utilise plusieurs techniques avancées :

- **Sélection du Rôle** : L'utilisateur peut choisir entre "Étudiant" et "Formateur". Le code change dynamiquement les couleurs (Bleu ou Jaune) pour que l'utilisateur sache visuellement où il se trouve.
- **Bascule Connexion/Inscription** : Au lieu de créer deux pages différentes, nous changeons simplement le contenu à l'intérieur de la même fenêtre grâce à une variable (`isLogin`).
- **Animations Premium** : Nous utilisons la bibliothèque `Framer Motion`. 
    - `AnimatePresence` permet de faire disparaître la fenêtre en douceur au lieu d'une coupure brutale.
    - Les effets de zoom et de fondu rendent l'application plus vivante et professionnelle.

## 3. La Barre de Navigation (Navbar.tsx)

C'est l'en-tête de l'application. Elle reste fixée en haut (`fixed`).

- **Effet de Verre (Glassmorphism)** : Grâce à `backdrop-blur`, la barre de navigation laisse transparaître ce qui se trouve derrière elle tout en restant lisible.
- **Réactivité (Responsive)** : Elle s'adapte automatiquement. Sur petit écran (téléphone), elle masque les liens inutiles pour ne pas encombrer l'espace.

## 4. Composants Visuels (Home Sections)

Chaque partie de la page d'accueil est un composant dédié :

- **Hero.tsx** : La section d'accueil avec le fond animé (`Aurora`). Elle utilise des "ShinyText" pour un effet de brillance sur le titre.
- **Ecosystem.tsx** : Explique les deux côtés de la plateforme (Apprendre vs Enseigner).
- **Features.tsx & SpotlightCard** : Utilise un effet de lumière qui suit la souris quand on survole les cartes de fonctionnalités.
- **LiveClasses.tsx** : Simule une interface de cours en direct pour montrer la puissance de l'outil Jitsi intégré.

## 5. Design & Outils techniques

- **Tailwind CSS** : Utilisé pour tout le style. Cela permet d'écrire le design directement dans le fichier HTML/React, ce qui rend le développement très rapide.
- **Lucide React** : Fournit toutes les icônes (Utilisateur, Livre, Vidéo, etc.) qui aident l'utilisateur à comprendre l'interface sans même lire le texte.
- **TypeScript** : C'est le langage utilisé (une version sécurisée de JavaScript). Il nous aide à éviter les erreurs de code en vérifiant que chaque donnée est du bon type (un nombre, du texte, etc.).

## 6. Langue et Expérience Utilisateur

Toute l'application est en **Français**. Nous avons veillé à ce que les messages soient clairs : "Bon retour !" pour la connexion, ou "Rejoignez-nous" pour l'inscription, afin de créer un lien amical avec l'utilisateur.
