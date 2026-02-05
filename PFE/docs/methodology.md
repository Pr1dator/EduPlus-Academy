# EduPlus Academy : Méthodologie du Projet

## 1. Vue d'ensemble : L'approche "Skeleton" orientée Front-End

Pour le développement de la plateforme d'e-learning **EduPlus Academy**, nous avons adopté une **méthodologie "Skeleton" (Squelette) orientée Front-End**. Contrairement au développement traditionnel "Bottom-Up" (base de données → logique → interface), cette stratégie privilégie l'interface utilisateur haute fidélité et l'expérience interactive comme moteur principal de toute l'architecture subséquente.

### Pourquoi cette approche ?
Les applications web modernes et performantes — particulièrement dans le secteur éducatif — exigent une clarté absolue dans l'expérience utilisateur (UX) et l'identité visuelle. En construi-sant le "squelette" en premier, nous créons un prototype vivant qui sert de plan directeur pour le backend.

---

## 2. Décomposition de la Méthodologie

### Phase A : Fondations Esthétiques & Composants
*   **Implémentation du Design System** : Établissement d'une configuration CSS/Tailwind robuste (`index.css`) avec des jetons de marque spécifiques (Jaune-Logo, Bleu-Logo, Obsidian-Dark).
*   **Atomes Réutilisables** : Création de "Bits" (composants UI réutilisables) comme `Aurora.tsx` pour les fonds WebGL ou `ShinyText.tsx` pour une typographie premium.
*   **Optimisation des Composants** : Réglage précoce des performances pour les animations lourdes et les shaders WebGL afin de garantir une stabilité à 60fps.

### Phase B : Squelette UI Haute Fidélité
*   **Mises en page Core** : Implémentation de la structure principale du site (Navbar, Hero, Footer).
*   **Portails des Parties Prenantes** : Visualisation précoce des hubs Étudiant, Formateur et Admin pour définir les besoins en données de chaque rôle utilisateur.
*   **Architecture Responsive** : Utilisation de stratégies Flexbox et Grid (par exemple, la technique "Auto-Margin") pour garantir que l'interface est prête pour la production sur tous les appareils.

### Phase C : Cartographie du Schéma de Données (Futur)
*   **Logique UI-vers-DB** : Utilisation des écrans front-end terminés pour cartographier les entités requises (Utilisateurs, Cours, Leçons, Analyses).
*   **Implémentation Backend** : Construction de l'API et de la base de données spécifiquement pour alimenter l'interface approuvée, éliminant le risque de structures de données mal adaptées.

---

## 3. Avantages Techniques

| Avantage | Description |
| :--- | :--- |
| **Itération Rapide** | Les ajustements UI/UX peuvent être faits en temps réel sans migrations de base de données coûteuses. |
| **Alignement des Parties Prenantes** | Fournit un visuel 1:1 du produit final à un stade précoce pour une approbation plus rapide. |
| **Sécurisation des Performances** | Garantit que les effets visuels complexes (WebGL, Motion) sont optimisés dès le premier jour. |
| **Backend Optimisé** | Le backend est construit pour servir un objectif spécifique et validé, menant à un code plus léger et plus rapide. |

---

## 4. Pile Technologique (Tech Stack)

*   **Cœur Front-End** : React 18, TypeScript, Vite.
*   **Styling** : Tailwind CSS (Moteur JIT).
*   **Mouvement** : Framer Motion (Physique Spring).
*   **Graphismes** : OGL / WebGL pour des arrière-plans ambiants haut de gamme.
*   **Icônes** : Lucide React.

---
> **Note pour le Rapport de Stage :** Cette méthodologie démontre un flux de travail moderne, compatible avec les méthodes Agiles, qui donne la priorité à la valeur utilisateur et à la faisabilité technique dès le départ.
