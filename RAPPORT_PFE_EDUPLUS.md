# RAPPORT DE PROJET DE FIN D'ÉTUDES

---

**République Tunisienne**  
**Ministère de l'Enseignement Supérieur et de la Recherche Scientifique**

**Université de Monastir**  
**Institut Supérieur d'Informatique de Mahdia (ISIMA)**

---

## MÉMOIRE DE FIN D'ÉTUDES

Présenté à l'Institut Supérieur d'Informatique de Mahdia

En vue de l'obtention de :
- **Licence en Informatique — Spécialité Génie Logiciel** (Ahmed Khalil LOUKIL)
- **Licence en Informatique de Gestion — Spécialité Business Intelligence** (Mohamed Aziz MASRI)

---

### DÉVELOPPEMENT D'UNE PLATEFORME WEB E-LEARNING : EDU PLUS ACADEMY

---

**Réalisé par :**
- **Ahmed Khalil LOUKIL**
- **Mohamed Aziz MASRI**

**Encadrant académique ISIMA :** M./Mme [Nom de l'encadrant académique]  
**Encadrant entreprise :** M./Mme [Nom de l'encadrant entreprise] — Smart Tech Mahdia

**Soutenu le** ............, devant la commission d'examen :

| Rôle | Nom |
|------|-----|
| Président | M./Mme ............ |
| Examinateur | M./Mme ............ |
| Encadrant ISIMA | M./Mme ............ |
| Encadrant Smart Tech | M./Mme ............ |

**Année universitaire 2024/2025**

---

## Remerciements

En premier lieu, nous remercions Dieu, le Tout Puissant, de nous avoir accordé la force, la patience et le courage nécessaires pour mener à bien ce projet de fin d'études.

Nous exprimons notre sincère gratitude et nos remerciements les plus profonds à notre encadrant académique à l'ISIMA, pour ses conseils précieux, son suivi rigoureux et sa disponibilité tout au long de la réalisation de ce projet.

Nous tenons également à remercier chaleureusement notre encadrant au sein de l'entreprise **Smart Tech Mahdia**, pour son accompagnement professionnel, ses orientations techniques pertinentes et la confiance qu'il nous a accordée.

Nos remerciements s'adressent aussi aux membres du jury pour avoir accepté d'évaluer notre travail et pour le temps qu'ils ont consacré à la lecture attentive de ce mémoire.

Nous remercions l'ensemble du corps enseignant de l'ISIMA qui, par leurs compétences et leur dévouement, nous ont permis d'acquérir les connaissances fondamentales nécessaires à notre formation.

Enfin, nos sincères remerciements vont à toute l'équipe de **Smart Tech Mahdia** pour leur accueil, leur soutien continu et l'environnement de travail stimulant qu'ils nous ont offert.

*Ahmed Khalil & Mohamed Aziz*

---

## Dédicaces

### Ahmed Khalil LOUKIL

Je dédie ce travail :

À mes chers parents, pour leur amour inconditionnel, leurs sacrifices et leur soutien indéfectible tout au long de mon parcours académique. Aucun mot ne saurait exprimer ma gratitude envers vous.

À mes frères et sœurs, pour leur encouragement et leur présence à mes côtés dans les moments les plus difficiles.

À toute ma famille, mes grands-parents, mes oncles et tantes, pour leurs prières et leur bienveillance.

À mes amis et collègues, pour les moments partagés et le soutien moral.

À mon binôme **Mohamed Aziz**, pour cette belle collaboration et cette aventure enrichissante.

*Ahmed Khalil*

### Mohamed Aziz MASRI

Je dédie ce travail :

À mes chers parents, qui ont toujours cru en moi et m'ont soutenu à chaque étape de ma vie. Votre amour et vos sacrifices sont la source de ma réussite.

À mes frères et sœurs, pour leur amour et leur soutien constant.

À toute ma famille, pour leurs encouragements et leurs prières.

À mes amis, qui ont rendu ces années d'études inoubliables.

À mon binôme **Ahmed Khalil**, pour son engagement, sa rigueur et cette collaboration fructueuse.

*Mohamed Aziz*

---

## Table des matières

- **Introduction générale** .......................................................................................................... 1
- **Chapitre 1 : Cadre général du projet** .................................................................................. 3
  - 1.1 Présentation de l'entreprise d'accueil ............................................................................. 3
  - 1.2 Présentation du projet .................................................................................................... 4
  - 1.3 Problématique ................................................................................................................ 5
  - 1.4 Étude de l'existant ........................................................................................................... 6
  - 1.5 Solution proposée ............................................................................................................ 7
  - 1.6 Méthodologie de travail .................................................................................................. 8
- **Chapitre 2 : Sprint 0 — Analyse et spécification des besoins** ............................................. 10
  - 2.1 Identification des acteurs ............................................................................................... 10
  - 2.2 Besoins fonctionnels ...................................................................................................... 11
  - 2.3 Besoins non fonctionnels ............................................................................................... 13
  - 2.4 Architecture technique ................................................................................................... 14
  - 2.5 Modèle de données (diagramme de classe global) ......................................................... 16
  - 2.6 Backlog du produit ......................................................................................................... 18
  - 2.7 Planning et découpage en sprints ................................................................................... 20
- **Chapitre 3 : Sprint 1 — Authentification, inscription et gestion des packs** ........................ 22
  - 3.1 Backlog du Sprint 1 ........................................................................................................ 22
  - 3.2 Diagrammes de cas d'utilisation ..................................................................................... 23
  - 3.3 Diagrammes de séquence .............................................................................................. 26
  - 3.4 Codage et tests .............................................................................................................. 30
- **Chapitre 4 : Sprint 2 — Gestion des cours, formateurs et étudiants** ................................ 35
  - 4.1 Backlog du Sprint 2 ........................................................................................................ 35
  - 4.2 Diagrammes de cas d'utilisation ..................................................................................... 36
  - 4.3 Diagrammes de séquence .............................................................................................. 39
  - 4.4 Codage et tests .............................................................................................................. 42
- **Chapitre 5 : Sprint 3 — Fonctionnalités avancées et administration** ............................... 47
  - 5.1 Backlog du Sprint 3 ........................................................................................................ 47
  - 5.2 Diagrammes de cas d'utilisation ..................................................................................... 48
  - 5.3 Diagrammes de séquence .............................................................................................. 51
  - 5.4 Codage et tests .............................................................................................................. 54
- **Chapitre 6 : Sprint de clôture — Environnement et technologies** .................................... 58
  - 6.1 Environnement de développement ................................................................................. 58
  - 6.2 Technologies et outils utilisés ........................................................................................ 60
- **Conclusion générale** ........................................................................................................... 64
- **Bibliographie / Webographie** .............................................................................................. 66

---

## Liste des figures

| N° | Figure | Page |
|----|--------|------|
| 1 | Logo de Smart Tech Mahdia | 3 |
| 2 | Cycle de vie SCRUM | 9 |
| 3 | Architecture trois-tiers de l'application | 14 |
| 4 | Architecture technique détaillée | 15 |
| 5 | Diagramme de classe global | 17 |
| 6 | Découpage du projet en sprints | 21 |
| 7 | Diagramme de cas d'utilisation global — Sprint 1 | 23 |
| 8 | Diagramme du cas d'utilisation « S'inscrire » | 24 |
| 9 | Diagramme du cas d'utilisation « S'authentifier » | 25 |
| 10 | Diagramme du cas d'utilisation « Choisir un pack » | 25 |
| 11 | Diagramme de séquence « S'inscrire » | 27 |
| 12 | Diagramme de séquence « S'authentifier » | 28 |
| 13 | Diagramme de séquence « Passer le test de placement » | 29 |
| 14 | Interface — Page d'accueil | 30 |
| 15 | Interface — Page d'inscription | 31 |
| 16 | Interface — Sélection de pack | 32 |
| 17 | Interface — Test de placement linguistique | 33 |
| 18 | Diagramme de cas d'utilisation global — Sprint 2 | 36 |
| 19 | Diagramme du cas d'utilisation « Gérer les cours » | 37 |
| 20 | Diagramme du cas d'utilisation « Consulter un cours » | 38 |
| 21 | Diagramme de séquence « Créer un cours » | 40 |
| 22 | Diagramme de séquence « Consulter un cours » | 41 |
| 23 | Interface — Dashboard formateur | 42 |
| 24 | Interface — Création de cours | 43 |
| 25 | Interface — Consultation de cours (étudiant) | 44 |
| 26 | Interface — Dashboard étudiant | 45 |
| 27 | Diagramme de cas d'utilisation global — Sprint 3 | 48 |
| 28 | Diagramme du cas d'utilisation « Messagerie en temps réel » | 49 |
| 29 | Diagramme du cas d'utilisation « Administration » | 50 |
| 30 | Diagramme de séquence « Chat en temps réel » | 52 |
| 31 | Diagramme de séquence « Gestion des classes (admin) » | 53 |
| 32 | Interface — Messagerie | 54 |
| 33 | Interface — Administration des classes | 55 |
| 34 | Interface — Sessions live Jitsi | 56 |
| 35 | Interface — Tableau de bord administrateur | 57 |
| 36 | Schéma de la base de données (Prisma) | 59 |

---

## Liste des tableaux

| N° | Tableau | Page |
|----|---------|------|
| 1 | Description des machines de développement | 58 |
| 2 | Identification des acteurs | 10 |
| 3 | Besoins fonctionnels par acteur | 11 |
| 4 | Besoins non fonctionnels | 13 |
| 5 | Backlog du produit | 18 |
| 6 | Découpage en sprints | 20 |
| 7 | Backlog du Sprint 1 | 22 |
| 8 | Description textuelle « S'inscrire » | 24 |
| 9 | Description textuelle « S'authentifier » | 25 |
| 10 | Backlog du Sprint 2 | 35 |
| 11 | Description textuelle « Créer un cours » | 37 |
| 12 | Description textuelle « Consulter un cours » | 38 |
| 13 | Backlog du Sprint 3 | 47 |
| 14 | Description textuelle « Envoyer un message » | 49 |
| 15 | Description textuelle « Gérer les classes » | 50 |
| 16 | Technologies utilisées | 60 |

---

## Introduction générale

Le secteur de l'éducation en Tunisie connaît une transformation numérique profonde, accélérée par les événements mondiaux récents et la nécessité croissante d'offrir des solutions pédagogiques flexibles et accessibles. Les plateformes e-learning s'imposent désormais comme un complément indispensable à l'enseignement traditionnel, permettant aux étudiants d'accéder aux contenus pédagogiques à tout moment et depuis n'importe quel endroit.

Dans ce contexte, l'entreprise **Smart Tech Mahdia** nous a confié la mission de concevoir et de développer **EDU PLUS Academy**, une plateforme web e-learning complète destin

# Chapitre 1 : Cadre général du projet

## Introduction

Ce premier chapitre a pour objectif de présenter le cadre général dans lequel s'inscrit notre projet de fin d'études. Nous commençons par la présentation de l'entreprise d'accueil **Smart Tech Mahdia**, puis nous définissons la problématique, réalisons une étude de l'existant et présentons la solution proposée ainsi que la méthodologie de travail adoptée.

## 1.1 Présentation de l'entreprise d'accueil

**Smart Tech Mahdia** est une entreprise technologique basée à Mahdia, Tunisie, spécialisée dans le développement de solutions numériques innovantes. L'entreprise intervient dans plusieurs domaines :

- **Développement web et mobile** : Conception et réalisation d'applications sur mesure
- **Solutions e-learning** : Plateformes éducatives intégrant les dernières technologies
- **Conseil en transformation numérique** : Accompagnement des entreprises dans leur digitalisation
- **Intelligence artificielle** : Intégration de solutions IA dans les produits numériques

**Coordonnées :**
- Email : smart.tech.mahdia@gmail.com
- Téléphone : +216 40 507 793
- Localisation : Mahdia, Tunisie

> *Figure 1 : Logo de Smart Tech Mahdia*

## 1.2 Présentation du projet

### 1.2.1 Cadre du projet

Notre projet de fin d'études s'inscrit dans le cadre de l'obtention de la licence en informatique à l'Institut Supérieur d'Informatique de Mahdia (ISIMA). Il a été réalisé au sein de l'entreprise **Smart Tech Mahdia** durant l'année universitaire 2024/2025.

Le projet consiste à concevoir et développer **EDU PLUS Academy**, une plateforme web e-learning complète intégrant :
- Un système d'inscription et d'authentification sécurisé
- Une gestion de packs d'apprentissage par cycles éducatifs et langues
- Un espace formateur avec création de cours multimédia
- Un espace étudiant avec suivi de progression
- Un tableau de bord administrateur complet
- Une messagerie en temps réel
- Des sessions live via Jitsi Meet
- Un assistant IA pour le test de placement linguistique
- Un système de gamification (XP, niveaux, badges, classement)

### 1.2.2 Objectifs du projet

Les objectifs principaux du projet sont :

1. **Centraliser** l'ensemble du processus pédagogique sur une seule plateforme
2. **Offrir** une expérience utilisateur moderne et intuitive pour les trois acteurs (admin, formateur, étudiant)
3. **Automatiser** l'évaluation initiale des étudiants en langues grâce à l'IA
4. **Faciliter** la communication entre formateurs et étudiants en temps réel
5. **Permettre** un suivi détaillé de la progression des étudiants
6. **Gérer** les abonnements et les paiements de manière structurée

## 1.3 Problématique

Le système éducatif tunisien fait face à plusieurs défis majeurs :

- **Manque de centralisation** : Les contenus pédagogiques sont dispersés entre plusieurs supports (papier, fichiers PDF, groupes Facebook), rendant difficile l'accès structuré au savoir.
- **Absence de suivi personnalisé** : Les formateurs n'ont pas d'outils efficaces pour suivre individuellement la progression de chaque étudiant.
- **Communication fragmentée** : Les échanges entre formateurs et étudiants se font via des canaux non sécurisés et non structurés (WhatsApp, Facebook Messenger).
- **Évaluation initiale inexistante** : Il n'existe pas de mécanisme automatisé pour évaluer le niveau des étudiants, particulièrement en langues étrangères.
- **Gestion administrative complexe** : La gestion des inscriptions, des groupes, des emplois du temps et des paiements se fait manuellement.

## 1.4 Étude de l'existant

Avant de proposer notre solution, nous avons étudié les plateformes e-learning existantes sur le marché :

### 1.4.1 Solutions internationales

| Plateforme | Points forts | Limites |
|------------|-------------|----------|
| **Moodle** | Open source, personnalisable, large communauté | Interface vieillissante, complexité de configuration, non adapté au contexte tunisien |
| **Google Classroom** | Gratuit, intégration Google, simple | Fonctionnalités limitées, pas de gestion d'abonnements, pas de test de placement |
| **Udemy / Coursera** | Contenu riche, certifications | Modèle marketplace inadapté aux établissements locaux, coût élevé, pas de gestion de groupes |

### 1.4.2 Solutions locales tunisiennes

Les solutions locales existantes souffrent généralement de :
- Interfaces non modernes et non responsives
- Absence de fonctionnalités de communication en temps réel
- Pas d'intégration d'intelligence artificielle
- Gestion limitée des cycles éducatifs spécifiques au système tunisien

### 1.4.3 Synthèse comparative

| Fonctionnalité | Moodle | Classroom | Udemy | **EDU PLUS** |
|----------------|--------|-----------|-------|--------------|
| Packs par cycle tunisien | ✘ | ✘ | ✘ | **✔** |
| Test de placement IA | ✘ | ✘ | ✘ | **✔** |
| Messagerie temps réel | Via plugin | ✘ | ✘ | **✔** |
| Sessions live intégrées | Via plugin | Google Meet | ✘ | **✔ (Jitsi)** |
| Gestion abonnements | ✘ | ✘ | ✔ | **✔** |
| Interface moderne | ✘ | ✔ | ✔ | **✔** |
| Cours multimédia (vidéo/PDF/audio) | ✔ | Limité | ✔ | **✔** |
| Quiz et évaluations | ✔ | ✔ | ✔ | **✔** |

## 1.5 Solution proposée

**EDU PLUS Academy** est notre réponse à ces problématiques. C'est une plateforme web e-learning complète qui offre :

1. **Un système de packs structuré** adapté au système éducatif tunisien :
   - **Packs académiques** : Primaire (3ème – 6ème), Collège (7ème – 9ème), Secondaire (1ère – Bac)
   - **Packs langues** : Anglais, Français, Espagnol, Allemand, Turc, Italien (niveaux A1 à C2)

2. **Trois espaces dédiés** :
   - **Étudiant** : Inscription, test de placement, consultation de cours, suivi de progression, quiz
   - **Formateur** : Création de cours multimédia, gestion des leçons, monitoring des étudiants
   - **Administrateur** : Gestion des utilisateurs, classes, groupes, abonnements, statistiques

3. **Des fonctionnalités innovantes** :
   - Test de placement linguistique généré par IA (Groq AI / LLaMA 3.3)
   - Messagerie en temps réel (Socket.IO)
   - Sessions live intégrées (Jitsi Meet)
   - Chatbot IA pour l'assistance pédagogique
   - Cours multimédia (vidéo, PDF, audio, texte)
   - Système de gamification : XP, niveaux, 16 badges, séries d'activité et classement

## 1.6 Méthodologie de travail

### 1.6.1 Méthodes Agiles

Les méthodes Agiles sont des approches de gestion de projet et de développement logiciel fondées sur des cycles itératifs et incrémentaux. Elles privilégient la collaboration, l'adaptabilité et la livraison continue de valeur.

### 1.6.2 Pourquoi SCRUM ?

Parmi les méthodes Agiles, nous avons choisi **SCRUM** pour les raisons suivantes :
- **Flexibilité** : Capacité d'adaptation aux changements de spécifications
- **Transparence** : Visibilité permanente sur l'avancement du projet
- **Itérations courtes** : Livraison régulière de fonctionnalités utilisables (sprints de 2-3 semaines)
- **Rétroaction continue** : Amélioration continue basée sur les retours

### 1.6.3 Les rôles SCRUM dans notre projet

| Rôle | Membre | Responsabilité |
|------|--------|----------------|
| **Product Owner** | Encadrant Smart Tech | Définition des besoins et priorisation du backlog |
| **Scrum Master** | Encadrant ISIMA | Facilitation, suivi méthodologique |
| **Équipe de développement** | Ahmed Khalil LOUKIL & Mohamed Aziz MASRI | Conception, développement et tests |

### 1.6.4 Langage de modélisation : UML

Pour la modélisation de notre système, nous avons utilisé le langage **UML** (Unified Modeling Language) qui est le standard de modélisation en génie logiciel. Les diagrammes utilisés incluent :
- Diagrammes de cas d'utilisation
- Diagrammes de séquence (système et détaillés)
- Diagramme de classe global

> *Figure 2 : Cycle de vie SCRUM*

## Conclusion

Dans ce chapitre, nous avons présenté le cadre général de notre projet, identifié la problématique, étudié les solutions existantes et justifié notre choix méthodologique. Le chapitre suivant sera consacré à l'analyse et la spécification détaillée des besoins de notre application.

---

# Chapitre 2 : Sprint 0 — Analyse et spécification des besoins

## Introduction

Le sprint 0 constitue la phase préparatoire de notre projet. Il est consacré à l'analyse approfondie des besoins, la définition de l'architecture technique, la conception du modèle de données et la planification du backlog produit.

## 2.1 Identification des acteurs

Notre plateforme EDU PLUS Academy met en interaction trois acteurs principaux :

| Acteur | Description |
|--------|-------------|
| **Étudiant** | Utilisateur principal qui s'inscrit, passe le test de placement, consulte les cours, suit sa progression et communique avec ses formateurs |
| **Formateur** | Enseignant qui crée et gère les cours, anime les sessions live, évalue les étudiants via des quiz et suit leur progression |
| **Administrateur** | Gère l'ensemble de la plateforme : utilisateurs, packs, groupes, classes, abonnements, vérifications et statistiques |

*Table 2 : Identification des acteurs*

## 2.2 Spécification des besoins fonctionnels

### 2.2.1 Besoins fonctionnels de l'étudiant

| ID | Besoin fonctionnel |
|----|--------------------|
| BF-E01 | S'inscrire sur la plateforme (nom, email, téléphone, adresse, mot de passe) |
| BF-E02 | Vérifier son email via un code de vérification |
| BF-E03 | S'authentifier avec email et mot de passe |
| BF-E04 | Choisir un pack d'apprentissage (académique ou langue) |
| BF-E05 | Passer un test de placement linguistique généré par IA |
| BF-E06 | Consulter les cours assignés (vidéo, PDF, audio, texte) |
| BF-E07 | Suivre sa progression (leçons complétées, quiz réussis) |
| BF-E08 | Passer des quiz d'évaluation |
| BF-E09 | Participer aux sessions live via Jitsi Meet |
| BF-E10 | Communiquer avec les formateurs via la messagerie temps réel |
| BF-E11 | Consulter et modifier son profil |
| BF-E12 | Gérer ses abonnements |
| BF-E13 | Interagir avec le chatbot IA pour l'assistance pédagogique |
| BF-E14 | Consulter son profil de gamification (XP, niveau, badges, classement) |
| BF-E15 | Visualiser le classement (leaderboard) global et par groupe |

### 2.2.2 Besoins fonctionnels du formateur

| ID | Besoin fonctionnel |
|----|--------------------|
| BF-F01 | S'authentifier sur la plateforme |
| BF-F02 | Consulter son tableau de bord avec statistiques |
| BF-F03 | Créer des cours multimédia (vidéo, PDF, audio, contenu texte riche) |
| BF-F04 | Organiser les cours en leçons structurées |
| BF-F05 | Créer et gérer des quiz d'évaluation |
| BF-F06 | Suivre la progression de ses étudiants (monitoring) |
| BF-F07 | Planifier et animer des sessions live (Jitsi Meet) |
| BF-F08 | Communiquer avec les étudiants via la messagerie |
| BF-F09 | Gérer son profil et ses spécialisations |
| BF-F10 | Publier/dépublier ses cours |

### 2.2.3 Besoins fonctionnels de l'administrateur

| ID | Besoin fonctionnel |
|----|--------------------|
| BF-A01 | S'authentifier sur le tableau de bord administrateur |
| BF-A02 | Gérer les utilisateurs (CRUD, vérification, changement de rôle) |
| BF-A03 | Gérer les packs d'apprentissage |
| BF-A04 | Gérer les niveaux et les classes (groupes) |
| BF-A05 | Gérer les abonnements et paiements |
| BF-A06 | Affecter les formateurs aux spécialisations et groupes |
| BF-A07 | Gérer les inscriptions et affectations aux groupes |
| BF-A08 | Consulter les statistiques et le Business Intelligence |
| BF-A09 | Gérer les tests de placement |
| BF-A10 | Envoyer des notifications aux utilisateurs |
| BF-A11 | Gérer le calendrier académique |
| BF-A12 | Gérer les cours (supervision) |

*Table 3 : Besoins fonctionnels par acteur*

## 2.3 Spécifications des besoins non fonctionnels

| Critère | Description |
|---------|-------------|
| **Performance** | Temps de chargement des pages < 2 secondes, support de connexions simultanées via Socket.IO |
| **Sécurité** | Authentification JWT, hashage bcrypt des mots de passe, middleware de protection des routes, validation des entrées |
| **Ergonomie** | Interface responsive (mobile-first), design moderne avec Tailwind CSS, animations fluides avec Framer Motion |
| **Extensibilité** | Architecture modulaire permettant l'ajout de nouvelles fonctionnalités sans refonte |
| **Disponibilité** | Application accessible 24h/24 via déploiement cloud |
| **Fiabilité** | Gestion d'erreurs robuste, validation des données côté client et serveur |
| **Maintenabilité** | Code TypeScript typé, architecture MVC côté backend, composants réutilisables côté frontend |

*Table 4 : Besoins non fonctionnels*

## 2.4 Architecture technique

### 2.4.1 Style architectural : Architecture trois-tiers

Notre application suit une architecture **trois-tiers** :

1. **Couche Présentation (Frontend)** : Application React SPA (Single Page Application) avec TypeScript, Vite comme bundler, et Tailwind CSS pour le styling.

2. **Couche Métier (Backend)** : Serveur Express.js avec TypeScript, implémentant une architecture MVC (Model-View-Controller) via les controllers et routes.

3. **Couche Données** : Base de données PostgreSQL accédée via Prisma ORM (Object-Relational Mapping) avec un schéma déclaratif.

> *Figure 3 : Architecture trois-tiers de l'application*

### 2.4.2 Architecture technique détaillée

```
┌───────────────────────────────────────────────────────┐
│                    FRONTEND (Client)                    │
│  React 19 + TypeScript + Vite + Tailwind CSS           │
│  ┌────────────┐ ┌────────────┐ ┌─────────────────┐  │
│  │ 29 Compo-  │ │ 34 Pages   │ │ Context/Services │  │
│  │ nents      │ │            │ │ Auth, API, etc.  │  │
│  └────────────┘ └────────────┘ └─────────────────┘  │
└───────────────────────┬───────────────────────────────┘
                        │ HTTP / WebSocket
┌───────────────────────┴───────────────────────────────┐
│                    BACKEND (Serveur)                     │
│  Express.js + TypeScript + Socket.IO                    │
│  ┌──────────────┐ ┌──────────────┐ ┌─────────────┐  │
│  │ 16 Control-│ │ 16 Routes  │ │ Middleware   │  │
│  │ lers       │ │            │ │ (Auth, etc.) │  │
│  └──────────────┘ └──────────────┘ └─────────────┘  │
└───────────────────────┬───────────────────────────────┘
                        │ Prisma ORM
┌───────────────────────┴───────────────────────────────┐
│              BASE DE DONNÉES                              │
│  PostgreSQL (25 modèles Prisma)                         │
│  + Groq AI (LLaMA 3.3) pour le test de placement        │
│  + Jitsi Meet pour les sessions live                    │
└───────────────────────────────────────────────────────┘
```

> *Figure 4 : Architecture technique détaillée*

## 2.5 Modèle de données — Diagramme de classe global

Notre base de données PostgreSQL comprend **28 modèles Prisma** interconnectés. Voici les modèles principaux :

### Modèles principaux

| Modèle | Description | Champs clés |
|--------|-------------|-------------|
| **User** | Utilisateur (tous rôles) | id, email, password, fullName, role (STUDENT/TRAINER/ADMIN), isVerified, phone, address, avatar, bio, selectedLevelId |
| **Pack** | Pack d'apprentissage | id, name, description, category, hours, price, icon |
| **Level** | Niveau éducatif | id, name, category (PRIMARY/COLLEGE/SECONDARY/LANGUAGE), order |
| **Group** | Groupe/classe | id, name, capacity, currentCount, isIndividual, levelId, packId |
| **Course** | Cours | id, title, description, published, authorId, levelId, packId, type, category, language, languageLevel, subject, thumbnailUrl |
| **Lesson** | Leçon | id, title, content, type (VIDEO/PDF/AUDIO/TEXT), fileUrl, courseId, order |
| **Enrollment** | Inscription à un cours | id, userId, courseId, completedAt |
| **Quiz** | Quiz d'évaluation | id, title, courseId, groupId, trainerId, questions (JSON) |
| **QuizAttempt** | Tentative de quiz | id, quizId, studentId, answers (JSON), score, submittedAt |
| **LessonProgress** | Progression dans les leçons | id, userId, lessonId, completed, completedAt |
| **UserSubscription** | Abonnement | id, userId, packId, type (GROUP/INDIVIDUAL), status, startDate, endDate, amount |
| **TrainerSpecialization** | Spécialisation formateur | id, trainerId, subject, language, languageLevel |
| **LiveSession** | Session live | id, title, scheduledAt, trainerId, groupId, jitsiRoomName, status |
| **UserGamification** | Profil de gamification | id, userId, totalXp, currentStreak, longestStreak, lessonsCompleted, coursesCompleted, quizzesCompleted, lastActiveDate |
| **Achievement** | Définition de badge | id, key, title, description, icon, xpReward, category, threshold |
| **UserAchievement** | Badge débloqué | id, userId, achievementId, unlockedAt |
| **Conversation** | Conver

# Chapitre 4 : Sprint 2 — Gestion des cours, formateurs et étudiants

## Introduction

Le deuxième sprint est dédié aux fonctionnalités centrales de la plateforme : la création et gestion des cours par les formateurs, la consultation des cours par les étudiants, le suivi de progression et le système de quiz.

## 4.1 Backlog du Sprint 2

| ID | User Story | Tâches |
|----|-----------|--------|
| US06 | Créer un cours | 6.A Conception des diagrammes |
| | | 6.B Développement du CourseCreator (upload vidéo/PDF/audio) |
| | | 6.C Développement de l'API CRUD cours (Multer pour upload) |
| | | 6.D Tests |
| US07 | Organiser en leçons | 7.A Conception |
| | | 7.B Développement de l'éditeur de leçons (drag-and-drop) |
| | | 7.C Développement de l'API leçons |
| | | 7.D Tests |
| US08 | Consulter les cours | 8.A Conception |
| | | 8.B Développement de la page CourseConsultation |
| | | 8.C Développement de l'API de consultation |
| | | 8.D Tests |
| US09 | Suivre la progression | 9.A Conception |
| | | 9.B Développement de la page ProgressionPage |
| | | 9.C Développement de l'API LessonProgress |
| | | 9.D Tests |
| US10-11 | Quiz | 10.A Conception |
| | | 10.B Développement du créateur de quiz (formateur) |
| | | 10.C Développement de la page QuizPage (étudiant) |
| | | 10.D Développement de l'API quiz et tentatives |
| | | 10.E Tests |

*Table 10 : Backlog du Sprint 2*

## 4.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 4.2.1 Diagramme de cas d'utilisation global — Sprint 2

> *Figure 18 : Diagramme de cas d'utilisation global — Sprint 2*

### 4.2.2 Le cas d'utilisation « Gérer les cours » (Formateur)

> *Figure 19 : Diagramme du cas d'utilisation « Gérer les cours »*

| Cas d'utilisation | Créer un cours multimédia |
|-------------------|--------------------------|
| **Acteurs** | Formateur |
| **Pré-condition** | Le formateur est authentifié et affecté à au moins un groupe |
| **Post-condition** | Le cours est créé et visible pour les étudiants du groupe |
| **Scénario principal** | 1. Le formateur accède à la page CourseManagement |
| | 2. Le système affiche ses missions (spécialisations) et groupes assignés |
| | 3. Le formateur clique sur « Créer un cours » pour un groupe |
| | 4. Le système affiche le formulaire CourseCreator |
| | 5. Le formateur remplit le titre, la description, la vignette |
| | 6. Le formateur ajoute des leçons (vidéo, PDF, audio, texte riche) |
| | 7. Le formateur publie le cours |
| | 8. Le système crée le cours avec les fichiers uploadés (Multer) |
| **Scénario alternatif** | Le formateur peut sauvegarder en brouillon sans publier |

*Table 11 : Description textuelle « Créer un cours »*

### 4.2.3 Le cas d'utilisation « Consulter un cours » (Étudiant)

> *Figure 20 : Diagramme du cas d'utilisation « Consulter un cours »*

| Cas d'utilisation | Consulter un cours |
|-------------------|--------------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est inscrit au cours via son groupe |
| **Post-condition** | L'étudiant a consulté le contenu et sa progression est mise à jour |
| **Scénario principal** | 1. L'étudiant accède à son dashboard |
| | 2. Il sélectionne un cours dans la liste |
| | 3. Le système affiche les leçons du cours |
| | 4. L'étudiant consulte une leçon (lecture vidéo, visualisation PDF, écoute audio) |
| | 5. Le système marque la leçon comme complétée dans LessonProgress |
| | 6. L'étudiant peut interagir avec le chatbot IA contextuel |

*Table 12 : Description textuelle « Consulter un cours »*

## 4.3 Diagrammes de séquence

### 4.3.1 Diagramme de séquence « Créer un cours »

1. **Formateur** → accède au CourseCreator via le **Dashboard Formateur**
2. **Frontend** → GET `/api/trainer/course-context` pour charger les missions
3. **Backend** → retourne les spécialisations et groupes du formateur via **Prisma**
4. **Formateur** → remplit le formulaire et upload les fichiers
5. **Frontend** → POST `/api/courses` avec FormData (multipart)
6. **Backend** → **Multer** traite les fichiers uploadés (vidéo, PDF, audio)
7. **Backend** → crée le **Course** et les **Lessons** dans PostgreSQL
8. **Backend** → crée les **Enrollments** pour tous les étudiants du groupe
9. **Backend** → crée une **Notification** pour les étudiants concernés

> *Figure 21 : Diagramme de séquence « Créer un cours »*

### 4.3.2 Diagramme de séquence « Consulter un cours »

1. **Étudiant** → clique sur un cours dans le **Dashboard Étudiant**
2. **Frontend** → GET `/api/courses/:id` avec le token JWT
3. **Backend** → vérifie l'inscription de l'étudiant via **Enrollment**
4. **Backend** → retourne le cours avec leçons et progression
5. **Étudiant** → consulte une leçon (lecteur vidéo, viewer PDF, lecteur audio)
6. **Frontend** → POST `/api/courses/:id/lessons/:id/progress` à la fin de la leçon
7. **Backend** → met à jour **LessonProgress** (completed: true)

> *Figure 22 : Diagramme de séquence « Consulter un cours »*

## 4.4 Codage et tests

### 4.4.1 Technologies spécifiques au Sprint 2

- **Upload de fichiers** : Multer (middleware Express pour multipart/form-data)
- **Drag-and-drop** : @dnd-kit/core et @dnd-kit/sortable (réorganisation des leçons)
- **Lecteur vidéo** : Élément HTML5 `<video>` natif avec contrôles personnalisés
- **Viewer PDF** : Intégration avec iframe et objet embed
- **Chatbot IA** : Groq SDK pour générer des réponses contextuelles par cours

### 4.4.2 Interfaces réalisées

**Dashboard Formateur**

Le tableau de bord du formateur affiche :
- Statistiques clés (nombre de cours, étudiants, sessions, quiz)
- Liste des missions (spécialisations) avec accès rapide
- Calendrier des sessions live à venir
- Notifications récentes

> *Figure 23 : Interface — Dashboard formateur*

**Création de cours (CourseCreator)**

Interface complète de création de cours avec :
- Formulaire de métadonnées (titre, description, vignette)
- Ajout de leçons par type (vidéo, PDF, audio, texte)
- Upload de fichiers avec barre de progression
- Réorganisation des leçons par drag-and-drop
- Prévisualisation avant publication

> *Figure 24 : Interface — Création de cours*

**Consultation de cours (Étudiant)**

Interface de consultation de cours avec :
- Barre latérale avec liste des leçons et progression
- Zone principale avec le contenu (vidéo/PDF/audio/texte)
- Bouton « Leçon suivante »
- Chat IA contextuel pour poser des questions sur le cours

> *Figure 25 : Interface — Consultation de cours (étudiant)*

**Dashboard Étudiant**

Le tableau de bord de l'étudiant affiche :
- Progression globale (pourcentage de cours complétés)
- Cours en cours avec barres de progression
- Prochaines sessions live
- Notifications et messages récents

> *Figure 26 : Interface — Dashboard étudiant*

## Conclusion

Ce deuxième sprint a permis de réaliser les fonctionnalités centrales de la plateforme : création de cours multimédia, consultation par les étudiants, suivi de progression et quiz. Le chapitre suivant sera consacré aux fonctionnalités avancées : messagerie, sessions live et administration.

---

# Chapitre 3 : Sprint 1 — Authentification, inscription et gestion des packs

## Introduction

Ce chapitre présente la réalisation du premier sprint de notre projet. Il couvre les fonctionnalités fondamentales : l'inscription, l'authentification, la sélection de packs d'apprentissage et le test de placement linguistique assisté par IA.

## 3.1 Backlog du Sprint 1

| ID | User Story | Tâches |
|----|-----------|--------|
| US01 | S'inscrire | 1.A Conception des diagrammes (cas d'utilisation, séquence, classe) | 
| | | 1.B Développement du formulaire d'inscription (React + validation) |
| | | 1.C Développement de l'API d'inscription (Express + bcrypt + Prisma) |
| | | 1.D Tests |
| US02 | Vérifier email | 2.A Conception |
| | | 2.B Développement envoi de code par email (Nodemailer) |
| | | 2.C Développement page de vérification |
| | | 2.D Tests |
| US03 | S'authentifier | 3.A Conception |
| | | 3.B Développement du système JWT (login/logout) |
| | | 3.C Développement du middleware d'authentification |
| | | 3.D Tests |
| US04 | Choisir un pack | 4.A Conception |
| | | 4.B Développement de la page de sélection de packs |
| | | 4.C Développement de l'API de gestion des packs |
| | | 4.D Tests |
| US05 | Test de placement IA | 5.A Conception |
| | | 5.B Intégration de Groq AI (LLaMA 3.3) |
| | | 5.C Développement de l'interface de test |
| | | 5.D Tests |

*Table 7 : Backlog du Sprint 1*

## 3.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 3.2.1 Diagramme de cas d'utilisation global — Sprint 1

Le diagramme de cas d'utilisation global du Sprint 1 illustre les interactions entre le visiteur/étudiant et le système pour les fonctionnalités d'authentification et de gestion des packs.

> *Figure 7 : Diagramme de cas d'utilisation global — Sprint 1*

### 3.2.2 Le cas d'utilisation « S'inscrire »

> *Figure 8 : Diagramme du cas d'utilisation « S'inscrire »*

| Cas d'utilisation | S'inscrire sur la plateforme |
|-------------------|------------------------------|
| **Acteurs** | Visiteur (futur étudiant) |
| **Pré-condition** | Le visiteur n'a pas de compte |
| **Post-condition** | Un compte étudiant est créé et un code de vérification est envoyé |
| **Scénario principal** | 1. Le visiteur accède à la page d'inscription |
| | 2. Le système affiche le formulaire (nom complet, email, téléphone, adresse, mot de passe) |
| | 3. Le visiteur remplit les champs et soumet le formulaire |
| | 4. Le système valide les données, hashe le mot de passe (bcrypt), crée le compte |
| | 5. Le système envoie un code de vérification par email (Nodemailer) |
| | 6. Le visiteur est redirigé vers l'étape de sélection de pack |
| **Scénario alternatif** | Si l'email existe déjà, le système affiche une erreur |
| | Si les données sont invalides, le système indique les champs erronés |

*Table 8 : Description textuelle « S'inscrire »*

### 3.2.3 Le cas d'utilisation « S'authentifier »

> *Figure 9 : Diagramme du cas d'utilisation « S'authentifier »*

| Cas d'utilisation | S'authentifier |
|-------------------|----------------|
| **Acteurs** | Utilisateur enregistré (tous rôles) |
| **Pré-condition** | L'utilisateur possède un compte valide |
| **Post-condition** | L'utilisateur est connecté et redirigé vers son dashboard |
| **Scénario principal** | 1. L'utilisateur accède au modal de connexion |
| | 2. Il saisit son email et mot de passe |
| | 3. Le système vérifie les identifiants (bcrypt compare) |
| | 4. Le système génère un token JWT et le stocke dans localStorage |
| | 5. L'utilisateur est redirigé vers son dashboard selon son rôle |
| **Scénario alternatif** | Si les identifiants sont incorrects, message d'erreur |
| | Si le compte n'est pas vérifié, redirection vers la page de vérification |

*Table 9 : Description textuelle « S'authentifier »*

### 3.2.4 Le cas d'utilisation « Choisir un pack »

> *Figure 10 : Diagramme du cas d'utilisation « Choisir un pack »*

L'étudiant nouvellement inscrit choisit entre un pack académique (Primaire, Collège, Secondaire) ou un pack de langue (Anglais, Français, etc.). Pour les packs langues, le système déclenche automatiquement le test de placement IA.

## 3.3 Diagrammes de séquence

### 3.3.1 Diagramme de séquence « S'inscrire »

Le diagramme de séquence illustre le flux complet d'inscription :

1. **Visiteur** → envoie les données d'inscription au **Frontend React**
2. **Frontend** → POST `/api/auth/register` vers le **Backend Express**
3. **Backend** → valide les données, hashe le mot de passe avec **bcrypt**
4. **Backend** → crée l'utilisateur dans **PostgreSQL** via **Prisma**
5. **Backend** → génère un code de vérification et l'envoie via **Nodemailer**
6. **Backend** → génère un **token JWT** et le retourne au Frontend
7. **Frontend** → stocke le token, redirige vers la sélection de pack

> *Figure 11 : Diagramme de séquence « S'inscrire »*

### 3.3.2 Diagramme de séquence « S'authentifier »

1. **Utilisateur** → saisit email/mot de passe dans le **Modal AuthModal**
2. **Frontend** → POST `/api/auth/login` vers le **Backend**
3. **Backend** → recherche l'utilisateur dans **PostgreSQL** via Prisma
4. **Backend** → compare le mot de passe avec **bcrypt.compare()**
5. **Backend** → génère un **JWT** signé avec le secret
6. **Frontend** → stocke le token, charge le profil utilisateur via **AuthContext**
7. **Frontend** → redirige vers le dashboard correspondant au rôle

> *Figure 12 : Diagramme de séquence « S'authentifier »*

### 3.3.3 Diagramme de séquence « Passer le test de placement »

1. **Étudiant** → sélectionne un pack langue et lance le test
2. **Frontend** → POST `/api/placement-test/generate` avec la langue choisie
3. **Backend** → envoie un prompt à **Groq AI (LLaMA 3.3)** pour générer des questions adaptées
4. **Groq AI** → retourne 10 questions à choix multiples (niveaux A1 à C2)
5. **Backend** → envoie les questions au **Frontend**
6. **Étudiant** → répond aux questions une par une (interface interactive)
7. **Frontend** → POST `/api/placement-test/submit` avec les réponses
8. **Backend** → envoie les réponses à **Groq AI** pour évaluation et détection du niveau
9. **Backend** → enregistre le résultat dans **LanguageTestResult**
10. **Backend** → affecte l'étudiant au groupe correspondant à son niveau détecté

> *Figure 13 : Diagramme de séquence « Passer le test de placement »*

## 3.4 Codage et tests

### 3.4.1 Technologies utilisées dans ce sprint

- **Frontend** : React 19, TypeScript, Framer Motion (animations), Tailwind CSS
- **Backend** : Express.js, bcrypt (hashage), jsonwebtoken (JWT), Nodemailer (emails)
- **IA** : Groq SDK avec le modèle LLaMA 3.3-70b-versatile
- **BDD** : PostgreSQL via Prisma ORM

### 3.4.2 Interfaces réalisées

**Page d'accueil (Landing Page)**

La page d'accueil présente la plateforme EDU PLUS avec :
- Section Hero avec animation Aurora
- Section Features (fonctionnalités clés)
- Section Courses (aperçu des packs)
- Section Testimonials (témoignages)
- Section CTA (Call to Action)
- Footer avec coordonnées Smart Tech

> *Figure 14 : Interface — Page d'accueil*

**Page d'inscription**

Le formulaire d'inscription en 3 étapes :
1. **Étape INFO** : Saisie des informations personnelles (nom, email, téléphone, adresse, mot de passe) avec validation en temps réel
2. **Étape PACK** : Sélection visuelle du pack (grille de cartes avec icônes, prix, descriptions)
3. **Étape SUCCESS** : Confirmation de création du compte avec animation de succès

> *Figure 15 : Interface — Page d'inscription*

**Sélection de pack**

Interface visuelle montrant les packs disponibles organisés en catégories :
- **Académiques** : Primaire, Collège, Secondaire (avec niveaux tunisiens)
- **Langues** : Anglais, Français, Espagnol, Allemand, Turc, Italien

Chaque pack affiche le nombre d'heures, le prix et une description.

> *Figure 16 : Interface — Sélection de pack*

**Test de placement linguistique**

Interface interactive pour le test généré par IA :
- Questions affichées une par une avec animation de transition
- Timer par question
- Barre de progression visuelle
- Résultat final avec niveau détecté (A1-C2) et score détaillé

> *Figure 

# Chapitre 6 : Sprint de clôture — Environnement et technologies

## Introduction

Ce dernier chapitre présente l'environnement de développement matériel et logiciel utilisé pour la réalisation du projet, ainsi que les technologies et outils employés.

## 6.1 Environnement de développement

### 6.1.1 Environnement matériel

| Ordinateur | Propriétaire | Processeur | RAM | Stockage | OS |
|------------|-------------|------------|-----|----------|----|
| HP Pavilion | Ahmed Khalil LOUKIL | Intel Core i7 | 16 GO | 512 GO SSD | Windows 11 |
| Lenovo | Mohamed Aziz MASRI | Intel Core i5 | 8 GO | 1 TO HDD | Windows 11 |

*Table 1 : Description des machines de développement*

### 6.1.2 Environnement logiciel

| Outil | Utilisation |
|-------|-------------|
| **Visual Studio Code** | Éditeur de code principal (extensions : ESLint, Prettier, Prisma, TypeScript) |
| **Git / GitHub** | Gestion de versions et collaboration |
| **Postman** | Tests des API REST |
| **pgAdmin 4** | Administration de la base PostgreSQL |
| **Figma** | Prototypage des interfaces utilisateur |
| **StarUML** | Modélisation UML (cas d'utilisation, séquence, classe) |
| **Google Docs** | Rédaction collaborative du rapport |
| **Discord / Google Meet** | Communication d'équipe |
| **Jira** | Gestion de projet Agile/SCRUM |

## 6.2 Technologies et outils utilisés

### 6.2.1 Technologies Frontend

| Technologie | Version | Description |
|------------|---------|-------------|
| **React** | 19 | Bibliothèque JavaScript pour construire des interfaces utilisateur interactives |
| **TypeScript** | 5.x | Sur-ensemble typé de JavaScript, améliore la maintenabilité et la robustesse du code |
| **Vite** | 6.x | Outil de build nouvelle génération, offrant un temps de démarrage quasi-instantané |
| **Tailwind CSS** | 4.x | Framework CSS utilitaire permettant un design rapide et responsive |
| **Framer Motion** | 12.x | Bibliothèque d'animations déclaratives pour React |
| **React Router DOM** | 7.x | Gestion du routage côté client (SPA) |
| **Axios** | 1.x | Client HTTP pour les requêtes API REST |
| **Socket.IO Client** | 4.x | Client WebSocket pour la communication temps réel |
| **Chart.js** | 4.x | Bibliothèque de graphiques pour les statistiques BI |
| **Lucide React** | 0.x | Bibliothèque d'icônes SVG légères et personnalisables |
| **@dnd-kit** | 6.x | Bibliothèque de drag-and-drop accessible pour React |
| **@jitsi/react-sdk** | 1.x | SDK React pour l'intégration de Jitsi Meet |

### 6.2.2 Technologies Backend

| Technologie | Version | Description |
|------------|---------|-------------|
| **Node.js** | 20+ | Environnement d'exécution JavaScript côté serveur |
| **Express.js** | 4.x | Framework web minimaliste pour Node.js |
| **TypeScript** | 5.x | Typage statique pour le code serveur |
| **Prisma** | 7.x | ORM nouvelle génération avec schéma déclaratif et migrations automatisées |
| **PostgreSQL** | 16+ | Système de gestion de base de données relationnelle robuste et performant |
| **Socket.IO** | 4.x | Serveur WebSocket pour la communication bidirectionnelle temps réel |
| **JSON Web Token** | 9.x | Standard pour l'authentification sans état (stateless) |
| **bcrypt** | 5.x | Bibliothèque de hashage sécurisé des mots de passe |
| **Multer** | 1.x | Middleware pour le traitement des uploads de fichiers (multipart/form-data) |
| **Nodemailer** | 6.x | Module d'envoi d'emails (vérification, notifications) |
| **Helmet** | 8.x | Middleware de sécurité pour les en-têtes HTTP |
| **Morgan** | 1.x | Middleware de journalisation des requêtes HTTP |
| **CORS** | 2.x | Middleware de gestion des requêtes cross-origin |

### 6.2.3 Intelligence Artificielle

| Technologie | Description |
|------------|-------------|
| **Groq SDK** | Client pour accéder aux modèles d'IA Groq (inférence ultra-rapide) |
| **LLaMA 3.3-70B-Versatile** | Modèle de langage utilisé pour la génération des tests de placement et le chatbot |
| **pdf-parse** | Extraction de texte des PDF pour le contexte IA des cours |

### 6.2.4 Statistiques du projet

| Métrique | Valeur |
|----------|--------|
| **Lignes de code Frontend** | ~25 000 lignes (TypeScript/TSX) |
| **Lignes de code Backend** | ~7 800 lignes (TypeScript) |
| **Total lignes de code** | **~32 800 lignes** |
| **Composants React** | 33 composants réutilisables |
| **Pages** | 36 pages |
| **Controllers Express** | 17 controllers |
| **Routes API** | 17 fichiers de routes |
| **Modèles Prisma** | 28 modèles |
| **Dépendances Frontend** | 17 packages |
| **Dépendances Backend** | 16 packages |

*Table 18 : Technologies utilisées*

> *Figure 40 : Schéma de la base de données (Prisma)*

## Conclusion

Ce chapitre a présenté l'ensemble des outils et technologies utilisés pour la réalisation de la plateforme EDU PLUS Academy. Le choix de technologies modernes (React 19, TypeScript, Prisma 7, Groq AI) nous a permis de livrer une application performante, maintenable et évolutive.

---

# Conclusion générale

Dans le cadre de notre projet de fin d'études réalisé au sein de **Smart Tech Mahdia**, nous avons conçu et développé **EDU PLUS Academy**, une plateforme web e-learning complète destinée au marché éducatif tunisien.

Ce rapport a détaillé l'ensemble des étapes de la réalisation de ce projet, en suivant la méthodologie **SCRUM** :

- **Le premier chapitre** a posé le cadre général du projet, identifié la problématique du marché éducatif tunisien et justifié la pertinence de notre solution.

- **Le deuxième chapitre** (Sprint 0) a permis de définir les besoins fonctionnels et non fonctionnels, concevoir l'architecture technique trois-tiers et planifier le découpage en sprints avec un backlog de 20 User Stories.

- **Le troisième chapitre** (Sprint 1) a abouti aux fondations de la plateforme : un système d'inscription avec vérification par email, une authentification sécurisée par JWT, une gestion de packs d'apprentissage et un test de placement linguistique innovant généré par intelligence artificielle (Groq AI / LLaMA 3.3).

- **Le quatrième chapitre** (Sprint 2) a livré le cœur pédagogique : un système complet de création de cours multimédia (vidéo, PDF, audio, texte), un espace étudiant avec suivi de progression, un système de quiz et un chatbot IA contextuel.

- **Le cinquième chapitre** (Sprint 3) a finalisé la plateforme avec les fonctionnalités avancées : messagerie en temps réel via Socket.IO, sessions live vidéo via Jitsi Meet, un tableau de bord administrateur complet avec gestion des classes, abonnements et statistiques Business Intelligence. Ce sprint a également intégré un **système de gamification** complet (XP, niveaux, 16 badges, séries d'activité, classement) ainsi qu'un **centre d'aide** avec FAQ interactive et contacts administration.

- **Le sixième chapitre** a présenté l'environnement technique et les technologies modernes utilisées, totalisant plus de **32 800 lignes de code** réparties sur **28 modèles de données**, **36 pages** et **33 composants React**.

Ce stage a été pour nous une expérience extrêmement enrichissante, tant sur le plan technique que professionnel. Il nous a permis de :

- **Approfondir** nos compétences en développement full-stack avec des technologies de pointe
- **Découvrir** l'intégration de l'intelligence artificielle dans des applications web
- **Pratiquer** la méthodologie Agile SCRUM dans un contexte professionnel réel
- **Renforcer** notre capacité à travailler en binôme et à gérer un projet complexe

### Perspectives

Comme perspectives d'amélioration, nous proposons :

1. **Application mobile** : Développer une version mobile native (React Native) pour un accès encore plus flexible
2. **Paiement en ligne** : Intégrer un module de paiement sécurisé (Stripe, Flouci) pour les abonnements
3. **Analyse IA avancée** : Utiliser l'IA pour générer des recommandations de cours personnalisées basées sur le profil de gamification
4. **Multi-tenant** : Adapter la plateforme pour servir plusieurs établissements indépendants
5. **Forum de discussion** : Ajouter un espace d'échange communautaire entre étudiants
6. **Gamification avancée** : Étendre le système avec des défis hebdomadaires, des récompenses saisonnières et des compétitions inter-groupes

---

# Bibliographie / Webographie

[1] Documentation React : https://react.dev/ [Consulté en 2025]

[2] Documentation TypeScript : https://www.typescriptlang.org/docs/ [Consulté en 2025]

[3] Documentatio

# Chapitre 5 : Sprint 3 — Fonctionnalités avancées et administration

## Introduction

Ce troisième et dernier sprint de développement couvre les fonctionnalités avancées de la plateforme : la messagerie en temps réel, les sessions live vidéo, le tableau de bord administrateur complet, le chatbot IA, les statistiques Business Intelligence, le **système de gamification** (XP, niveaux, badges, classement) et le **centre d'aide** avec FAQ interactive.

## 5.1 Backlog du Sprint 3

| ID | User Story | Tâches |
|----|-----------|--------|
| US12 | Messagerie temps réel | 12.A Conception |
| | | 12.B Intégration Socket.IO (serveur et client) |
| | | 12.C Développement de la page MessagesPage |
| | | 12.D Développement de l'API conversations et messages |
| | | 12.E Tests |
| US13 | Sessions live | 13.A Conception |
| | | 13.B Intégration Jitsi Meet SDK |
| | | 13.C Développement de la planification de sessions |
| | | 13.D Tests |
| US14-17 | Administration | 14.A Conception du dashboard admin |
| | | 14.B Développement gestion utilisateurs |
| | | 14.C Développement gestion classes/groupes |
| | | 14.D Développement gestion abonnements |
| | | 14.E Développement affectation formateurs |
| | | 14.F Tests |
| US18 | Business Intelligence | 18.A Développement des statistiques (Chart.js) |
| | | 18.B Tests |
| US19 | Chatbot IA | 19.A Intégration Groq AI contextuel |
| | | 19.B Développement interface chat IA |
| | | 19.C Tests |
| US20 | Gamification | 20.A Conception du système XP/niveaux/badges |
| | | 20.B Développement backend (gamificationService) |
| | | 20.C Développement des composants (LeaderboardWidget, badges, classement) |
| | | 20.D Tests |
| US21 | Centre d'aide | 21.A Développement FAQ et contacts (SupportSection) |
| | | 21.B Tests |

*Table 13 : Backlog du Sprint 3*

## 5.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 5.2.1 Diagramme de cas d'utilisation global — Sprint 3

> *Figure 27 : Diagramme de cas d'utilisation global — Sprint 3*

### 5.2.2 Le cas d'utilisation « Messagerie en temps réel »

> *Figure 28 : Diagramme du cas d'utilisation « Messagerie en temps réel »*

| Cas d'utilisation | Envoyer un message en temps réel |
|-------------------|----------------------------------|
| **Acteurs** | Étudiant, Formateur |
| **Pré-condition** | L'utilisateur est authentifié et membre d'un groupe |
| **Post-condition** | Le message est envoyé et reçu instantanément par les membres du groupe |
| **Scénario principal** | 1. L'utilisateur accède à la page Messages |
| | 2. Le système affiche les conversations de ses groupes |
| | 3. L'utilisateur sélectionne une conversation |
| | 4. Le système charge l'historique des messages |
| | 5. L'utilisateur saisit et envoie un message (texte ou fichier) |
| | 6. Le message est transmis via Socket.IO à tous les membres connectés |
| | 7. Le message est persisté dans la base de données |
| **Scénario alternatif** | L'utilisateur peut envoyer des fichiers (images, documents) |

*Table 14 : Description textuelle « Envoyer un message »*

### 5.2.3 Le cas d'utilisation « Administration des classes »

> *Figure 29 : Diagramme du cas d'utilisation « Administration »*

| Cas d'utilisation | Gérer les classes et groupes |
|-------------------|------------------------------|
| **Acteurs** | Administrateur |
| **Pré-condition** | L'admin est authentifié avec le rôle ADMIN |
| **Post-condition** | Les groupes sont créés/modifiés et les étudiants sont affectés |
| **Scénario principal** | 1. L'admin accède à la page ClassManagement |
| | 2. Le système affiche les niveaux avec leurs groupes |
| | 3. L'admin peut créer un nouveau groupe pour un niveau |
| | 4. L'admin peut affecter des étudiants non assignés aux groupes |
| | 5. L'admin peut consulter les détails d'un groupe (étudiants, formateur, cours) |
| | 6. L'admin peut créer des groupes individuels (isIndividual) pour les abonnements individuels |
| **Scénario alternatif** | Si un groupe est plein, le système en crée un nouveau automatiquement |

*Table 15 : Description textuelle « Gérer les classes »*

### 5.2.4 Le cas d'utilisation « Consulter la gamification »

> *Figure 30 : Diagramme du cas d'utilisation « Gamification »*

| Cas d'utilisation | Consulter son profil de gamification et le classement |
|-------------------|-------------------------------------------------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est authentifié et a une souscription active |
| **Post-condition** | Le profil de gamification est affiché avec XP, niveau, badges et classement |
| **Scénario principal** | 1. L'étudiant accède au tableau de bord |
| | 2. Le widget LeaderboardWidget affiche le classement et le rang de l'étudiant |
| | 3. L'étudiant peut cliquer pour accéder à la page Classement complète |
| | 4. Le système affiche : XP total, niveau actuel, série d'activité, badges débloqués |
| | 5. Le classement est affiché avec avatars, niveaux et XP des autres étudiants |
| | 6. L'étudiant peut filtrer le classement (global ou par groupe) |
| **Scénario alternatif** | Si l'étudiant n'a pas encore de profil, le système en crée un avec 0 XP |

*Table 16 : Description textuelle « Consulter la gamification »*

### 5.2.5 Le cas d'utilisation « Accéder au centre d'aide »

| Cas d'utilisation | Accéder au centre d'aide et FAQ |
|-------------------|----------------------------------|
| **Acteurs** | Étudiant, Formateur |
| **Pré-condition** | L'utilisateur est authentifié |
| **Post-condition** | L'utilisateur obtient les réponses à ses questions ou les coordonnées de contact |
| **Scénario principal** | 1. L'utilisateur accède au centre d'aide (via le menu profil ou l'icône flottante) |
| | 2. Le système affiche la FAQ interactive organisée par catégories |
| | 3. L'utilisateur peut rechercher dans les questions fréquentes |
| | 4. L'utilisateur peut consulter les coordonnées de contact (téléphone, email, adresse) |
| **Scénario alternatif** | L'utilisateur non authentifié peut accéder via l'icône flottante sur les pages publiques |

*Table 17 : Description textuelle « Accéder au centre d'aide »*

## 5.3 Diagrammes de séquence

### 5.3.1 Diagramme de séquence « Chat en temps réel »

1. **Utilisateur** → se connecte au **serveur Socket.IO** via WebSocket
2. **Backend** → authentifie le token JWT et associe le socket à l'utilisateur
3. **Utilisateur** → rejoint les rooms de ses groupes (`joinRoom`)
4. **Utilisateur** → envoie un message via `socket.emit('sendMessage', data)`
5. **Backend** → persiste le message dans **PostgreSQL** (table Message)
6. **Backend** → diffuse le message aux membres via `io.to(roomId).emit('newMessage')`
7. **Tous les membres connectés** reçoivent le message en temps réel
8. Les membres déconnectés voient le message à leur prochaine connexion

> *Figure 31 : Diagramme de séquence « Chat en temps réel »*

### 5.3.2 Diagramme de séquence « Gestion des classes (admin) »

1. **Admin** → accède à ClassManagement depuis le **Dashboard Admin**
2. **Frontend** → GET `/api/admin/levels` + `/api/admin/users?unassigned=true`
3. **Backend** → retourne les niveaux avec groupes, packs et étudiants
4. **Admin** → sélectionne un niveau et un groupe
5. **Admin** → affecte un étudiant au groupe
6. **Frontend** → POST `/api/admin/groups/:id/assign` avec userId
7. **Backend** → vérifie la capacité, ajoute l'étudiant via Prisma
8. **Backend** → crée les enrollments pour les cours du groupe

> *Figure 32 : Diagramme de séquence « Gestion des classes (admin) »*

### 5.3.3 Diagramme de séquence « Gamification — Attribution d'XP et badges »

1. **Étudiant** → complète une leçon / un cours / un quiz via le **Frontend**
2. **Frontend** → POST `/api/lessons/:id/complete` (ou `/api/quiz/submit`)
3. **Backend** → met à jour la progression dans **PostgreSQL**
4. **Backend** → appelle `gamificationService.awardXP(userId, action)`
5. **gamificationService** → incrémente `totalXp`, met à jour `currentStreak` et `lastActiveDate`
6. **gamificationService** → vérifie les seuils de badges (`ACHIEVEMENT_DEFS`)
7. Si un badge est débloqué → **Backend** crée un `UserAchievement` et émet un événement **Socket.IO** (`achievement:unlocked`)
8. Si le niveau change → **Backend** émet un événement **Socket.IO** (`level:up`)
9. **Frontend** → affiche une notification animée (toast) avec le badge ou le nouveau niveau
10. **Classement** → le leaderboard est recalculé automatiquement par `totalXp` DESC

> *Figure 33 : Diagramme de séquence « Gamification — Attribution d'XP »*

## 5.4 Codage et tests

### 5.4.1 Technologies spécifiques au Sprint 3

- **WebSocket** : Socket.IO (communication bidirectionnelle temps réel)
- **Vidéoconférence** : @jitsi/react-sdk (intégration Jitsi Meet)
- **Graphiques** : Chart.js + react-chartjs-2 (statistiques Business Intelligence)
- **IA contextuelle** : Groq SDK (chatbot par cours avec contexte PDF/texte)
- **Sécurité** : Helmet (en-têtes HTTP sécurisés), middleware auth par rôle
- **Gamification** : Service dédié (gamificationService.ts) avec 16 achievements, 6 niveaux, système de streaks

### 5.4.2 Interfaces réalisées

**Messagerie en temps réel**

Interface de chat complète avec :
- Liste des conversations (groupes) dans la barre latérale
- Zone de messages avec scroll infini
- Indicateur de présence en ligne
- Support des fichiers et images
- Indicateur de message non lu

> *Figure 34 : Interface — Messagerie*

**Administration des classes**

Interface d'administration avec :
- Vue hiérarchique : Niveaux > Groupes > Étudiants
- Drag-and-drop pour l'affectation des étudiants
- Badges visuels : groupes individuels en violet, groupes pleins en rouge
- Modal de détail par étudiant avec abonnements et progression
- Filtres par pack, niveau et type d'abonnement

> *Figure 35 : Interface — Administration des classes*

**Sessions live Jitsi Meet**

Intégration de vidéoconférence avec :
- Planification de sessions (date, heure, durée, groupe)
- Génération automatique du nom de salle Jitsi
- Intégration du SDK Jitsi Meet dans un composant React
- Statuts de session : SCHEDULED, LIVE, COMPLETED

> *Figure 36 : Interface — Sessions live Jitsi*

**Tableau de bord administrateur**

Dashboard complet avec :
- Vue d'ensemble (AdminOverview) : statistiques globales, graphiques Chart.js
- Gestion des utilisateurs (Users) : CRUD, vérification, changement de rôle
- Gestion des cours (Courses) : supervision, publication
- Gestion des inscriptions (Enrollments)
- Gestion des tests de placement (TestManagement)
- Paiements et abonnements (Payments)
- Business Intelligence : graphiques de revenus, inscriptions par mois, répartition par pack
- Système de gamification : XP, niveaux, badges, séries d'activité et classement
- Centre d'aide : FAQ interactive et contacts administration
- Notifications système

> *Figure 37 : Interface — Tableau de bord administrateur*

**Système de gamification**

Système de motivation intégré avec :
- **6 niveaux** progressifs : Débutant (🌱) → Apprenti (📘) → Explorateur (🧭) → Savant (🎓) → Expert (💎) → Maître (👑)
- **16 badges** répartis en 5 catégories : Leçons, Cours, Quiz, Séries d'activité, Jalons XP
- **Widget LeaderboardWidget** dans le tableau de bord étudiant avec classement temps réel
- **Page Classement** complète avec filtres (global/groupe), recherche, avatars et animations
- **Attribution automatique** d'XP : +10 par leçon, +50 par cours, +25 par quiz réussi, +5 par jour de série
- **Notifications temps réel** via Socket.IO lors du déverrouillage d'un badge ou d'un changement de niveau

> *Figure 38 : Interface — Système de gamification et classement*

**Centre d'aide**

Interface d'assistance avec :
- FAQ interactive organisée par catégories (Inscription, Cours, Paiement, Technique)
- Recherche instantanée dans les questions fréquentes
- Coordonnées de contact : téléphone, email, adresse physique
- Icône d'aide flottante (SupportHelper) sur les pages publiques
- Accès depuis le menu profil dans le dashboard

> *Figure 39 : Interface — Centre d'aide et FAQ*

## Conclusion

Ce dernier sprint a abouti à la version complète de la plateforme EDU PLUS Academy, avec l'ensemble des fonctionnalités avancées : messagerie temps réel, sessions live, administration complète, intelligence artificielle, **système de gamification** (XP, niveaux, 16 badges, classement) et **centre d'aide** avec FAQ interactive. Le chapitre suivant présentera l'environnement de développement et les technologies utilisées.

---
