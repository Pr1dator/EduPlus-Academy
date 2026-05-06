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
  - 1.5 Solution proposée ............................................................................................................ 8
  - 1.6 Méthodologie de travail .................................................................................................. 9
- **Chapitre 2 : Sprint 0 — Analyse et spécification des besoins** ............................................. 12
  - 2.1 Identification des acteurs ............................................................................................... 12
  - 2.2 Besoins fonctionnels ...................................................................................................... 13
  - 2.3 Besoins non fonctionnels ............................................................................................... 15
  - 2.4 Architecture technique ................................................................................................... 16
  - 2.5 Modèle de données (diagramme de classe global) ......................................................... 18
  - 2.6 Backlog du produit ......................................................................................................... 20
  - 2.7 Planning et découpage en sprints ................................................................................... 22
- **Chapitre 3 : Sprint 1 — Espace Visiteur et Authentification** ................................................ 24
  - 3.1 Backlog du Sprint 1 ........................................................................................................ 24
  - 3.2 Diagrammes de cas d'utilisation ..................................................................................... 25
  - 3.3 Diagrammes de séquence .............................................................................................. 28
  - 3.4 Codage et tests .............................................................................................................. 32
- **Chapitre 4 : Sprint 2 — Espace Administrateur (Base) et Inscriptions** ............................... 37
  - 4.1 Backlog du Sprint 2 ........................................................................................................ 37
  - 4.2 Diagrammes de cas d'utilisation ..................................................................................... 38
  - 4.3 Diagrammes de séquence .............................................................................................. 42
  - 4.4 Codage et tests .............................................................................................................. 45
- **Chapitre 5 : Sprint 3 — Espace Formateur et Étudiant (Cours, Sessions Live et Profils)** .... 50
  - 5.1 Backlog du Sprint 3 ........................................................................................................ 50
  - 5.2 Diagrammes de cas d'utilisation ..................................................................................... 51
  - 5.3 Diagrammes de séquence .............................................................................................. 55
  - 5.4 Codage et tests .............................................................................................................. 58
- **Chapitre 6 : Sprint 4 — Quiz, Évaluations et Intelligence Artificielle** ................................. 62
  - 6.1 Backlog du Sprint 4 ........................................................................................................ 62
  - 6.2 Diagrammes de cas d'utilisation ..................................................................................... 63
  - 6.3 Diagrammes de séquence .............................................................................................. 67
  - 6.4 Codage et tests .............................................................................................................. 70
- **Chapitre 7 : Sprint 5 — Messagerie, Notifications et Supervision Admin** .......................... 75
  - 7.1 Backlog du Sprint 5 ........................................................................................................ 75
  - 7.2 Diagrammes de cas d'utilisation ..................................................................................... 76
  - 7.3 Diagrammes de séquence .............................................................................................. 80
  - 7.4 Codage et tests .............................................................................................................. 82
- **Chapitre 8 : Sprint 6 — Business Intelligence, Gamification et Soutenance** ...................... 87
  - 8.1 Backlog du Sprint 6 ........................................................................................................ 87
  - 8.2 Diagrammes de cas d'utilisation ..................................................................................... 88
  - 8.3 Codage et tests .............................................................................................................. 90
  - 8.4 Environnement de développement ................................................................................. 92
  - 8.5 Technologies et outils utilisés ........................................................................................ 94
- **Conclusion générale** ........................................................................................................... 98
- **Bibliographie / Webographie** .............................................................................................. 100

---

## Liste des figures

| N° | Figure | Page |
|----|--------|------|
| 1 | Logo de Smart Tech Mahdia | 3 |
| 2 | Cycle de vie SCRUM | 10 |
| 3 | Architecture trois-tiers de l'application | 16 |
| 4 | Architecture technique détaillée | 17 |
| 5 | Diagramme de classe global | 19 |
| 6 | Découpage du projet en sprints | 22 |
| 7 | Diagramme de cas d'utilisation global — Sprint 1 | 25 |
| 8 | Diagramme du cas d'utilisation « S'inscrire » | 26 |
| 9 | Diagramme du cas d'utilisation « S'authentifier » | 27 |
| 10 | Diagramme du cas d'utilisation « Choisir un pack » | 27 |
| 11 | Diagramme de séquence « S'inscrire » | 29 |
| 12 | Diagramme de séquence « S'authentifier » | 30 |
| 13 | Diagramme de séquence « Paiement Stripe » | 31 |
| 14 | Interface — Page d'accueil (Landing Page) | 32 |
| 15 | Interface — Page d'inscription multi-étapes | 33 |
| 16 | Interface — Sélection de pack | 34 |
| 17 | Interface — Paiement et vérification | 35 |
| 18 | Diagramme de cas d'utilisation global — Sprint 2 | 38 |
| 19 | Diagramme du cas d'utilisation « Créer un cours » (Formateur) | 39 |
| 20 | Diagramme du cas d'utilisation « Consulter un cours » (Étudiant) | 40 |
| 21 | Diagramme de séquence « Créer un cours » | 43 |
| 22 | Diagramme de séquence « Consulter un cours » | 44 |
| 23 | Interface — Dashboard formateur | 45 |
| 24 | Interface — Création de cours (CourseCreator) | 46 |
| 25 | Interface — Consultation de cours (Étudiant) | 47 |
| 26 | Interface — Dashboard étudiant | 48 |
| 27 | Diagramme de cas d'utilisation global — Sprint 3 | 51 |
| 28 | Diagramme du cas d'utilisation « Créer un quiz » (Formateur) | 52 |
| 29 | Diagramme du cas d'utilisation « Passer un quiz » (Étudiant) | 53 |
| 30 | Diagramme du cas d'utilisation « Test de placement linguistique » | 54 |
| 31 | Diagramme de séquence « Créer un quiz avec IA » | 56 |
| 32 | Diagramme de séquence « Passer un quiz » | 57 |
| 33 | Diagramme de séquence « Test de placement IA » | 58 |
| 34 | Interface — Gestion des quiz (Formateur) | 59 |
| 35 | Interface — Page quiz (Étudiant) | 60 |
| 36 | Interface — Test de placement linguistique | 61 |
| 37 | Diagramme de cas d'utilisation global — Sprint 4 | 63 |
| 38 | Diagramme du cas d'utilisation « Messagerie en temps réel » | 64 |
| 39 | Diagramme du cas d'utilisation « Sessions live » | 65 |
| 40 | Diagramme du cas d'utilisation « Chatbot IA » | 66 |
| 41 | Diagramme de séquence « Chat en temps réel » | 68 |
| 42 | Diagramme de séquence « Session live Jitsi » | 69 |
| 43 | Diagramme de séquence « Chatbot IA contextuel » | 70 |
| 44 | Interface — Messagerie | 71 |
| 45 | Interface — Sessions live Jitsi Meet | 72 |
| 46 | Interface — Chatbot IA (EduBot) | 73 |
| 47 | Diagramme de cas d'utilisation global — Sprint 5 | 76 |
| 48 | Diagramme du cas d'utilisation « Administration » | 77 |
| 49 | Diagramme du cas d'utilisation « Business Intelligence » | 78 |
| 50 | Diagramme de séquence « Gestion des classes (Admin) » | 80 |
| 51 | Diagramme de séquence « Notifications ciblées » | 81 |
| 52 | Interface — Tableau de bord administrateur | 82 |
| 53 | Interface — Gestion des classes | 83 |
| 54 | Interface — Business Intelligence | 84 |
| 55 | Interface — Système de notifications | 85 |
| 56 | Diagramme du cas d'utilisation « Gamification » | 88 |
| 57 | Diagramme de séquence « Attribution d'XP et badges » | 89 |
| 58 | Interface — Gamification et classement | 90 |
| 59 | Interface — Centre d'aide et FAQ | 91 |
| 60 | Schéma de la base de données (Prisma) | 93 |

---

## Liste des tableaux

| N° | Tableau | Page |
|----|---------|------|
| 1 | Fiche d'identité de Smart Tech Mahdia | 4 |
| 2 | Identification des acteurs | 12 |
| 3 | Besoins fonctionnels de l'étudiant | 13 |
| 4 | Besoins fonctionnels du formateur | 14 |
| 5 | Besoins fonctionnels de l'administrateur | 14 |
| 6 | Besoins non fonctionnels | 15 |
| 7 | Modèles principaux de la base de données | 18 |
| 8 | Backlog du produit | 20 |
| 9 | Découpage en sprints | 22 |
| 10 | Backlog du Sprint 1 | 24 |
| 11 | Description textuelle « S'inscrire » | 26 |
| 12 | Description textuelle « S'authentifier » | 27 |
| 13 | Backlog du Sprint 2 | 37 |
| 14 | Description textuelle « Créer un cours » | 39 |
| 15 | Description textuelle « Consulter un cours » | 41 |
| 16 | Backlog du Sprint 3 | 50 |
| 17 | Description textuelle « Créer un quiz » | 52 |
| 18 | Description textuelle « Passer un quiz » | 53 |
| 19 | Description textuelle « Test de placement » | 54 |
| 20 | Backlog du Sprint 4 | 62 |
| 21 | Description textuelle « Envoyer un message » | 64 |
| 22 | Description textuelle « Sessions live » | 65 |
| 23 | Description textuelle « Chatbot IA » | 66 |
| 24 | Backlog du Sprint 5 | 75 |
| 25 | Description textuelle « Gérer les classes » | 77 |
| 26 | Description textuelle « Business Intelligence » | 79 |
| 27 | Backlog du Sprint 6 | 87 |
| 28 | Description textuelle « Consulter la gamification » | 88 |
| 29 | Description textuelle « Centre d'aide » | 89 |
| 30 | Description des machines de développement | 92 |
| 31 | Environnement logiciel | 93 |
| 32 | Technologies Frontend | 94 |
| 33 | Technologies Backend | 95 |
| 34 | Technologies Intelligence Artificielle | 96 |
| 35 | Statistiques du projet | 97 |

---

## Introduction générale

Le secteur de l'éducation en Tunisie connaît une transformation numérique profonde, accélérée par les événements mondiaux récents et la nécessité croissante d'offrir des solutions pédagogiques flexibles et accessibles. Les plateformes e-learning s'imposent désormais comme un complément indispensable à l'enseignement traditionnel, permettant aux étudiants d'accéder aux contenus pédagogiques à tout moment et depuis n'importe quel endroit.

Dans ce contexte, l'entreprise **Smart Tech Mahdia** nous a confié la mission de concevoir et de développer **EDU PLUS Academy**, une plateforme web e-learning complète destinée au marché éducatif tunisien. Cette plateforme vise à centraliser l'ensemble du processus pédagogique — de l'inscription jusqu'à l'évaluation — sur un outil unique, moderne et intuitif.

La plateforme intègre plusieurs fonctionnalités innovantes : un système de packs d'apprentissage adaptés aux cycles éducatifs tunisiens, un test de placement linguistique assisté par intelligence artificielle, une messagerie en temps réel, des sessions de vidéoconférence en direct, un chatbot pédagogique intelligent, ainsi qu'un système de gamification pour motiver les apprenants.

Le présent rapport, qui couronne le travail qui nous a été confié, s'articule autour de huit chapitres :

- **Le premier chapitre**, intitulé « Cadre général du projet », présente l'entreprise d'accueil, la problématique, l'étude de l'existant et la méthodologie adoptée.

- **Le deuxième chapitre**, « Sprint 0 — Analyse et spécification des besoins », détaille l'identification des acteurs, les besoins fonctionnels et non fonctionnels, l'architecture technique et le planning du projet.

- **Le troisième chapitre**, « Sprint 1 — Espace Visiteur et Authentification », couvre la mise en place de la vitrine de la plateforme (Landing Page, Packs, À propos) et le système d'authentification de base.

- **Le quatrième chapitre**, « Sprint 2 — Espace Administrateur (Base) et Inscriptions », présente la configuration initiale de l'administration (gestion des utilisateurs, classes/groupes) et le flux complet d'inscription avec paiement de l'étudiant.

- **Le cinquième chapitre**, « Sprint 3 — Espace Formateur et Étudiant (Cours, Sessions Live et Profils) », construit le cœur pédagogique : dashboards, profils, flux complet de création/consultation des cours, et sessions live vidéo via Jitsi Meet.

- **Le sixième chapitre**, « Sprint 4 — Quiz, Évaluations et Intelligence Artificielle », aborde le système d'évaluation complet (quiz et test de placement) avec un fort appui de l'IA : génération de quiz depuis PDF, chatbot pédagogique EduBot et recommandations personnalisées.

- **Le septième chapitre**, « Sprint 5 — Messagerie, Notifications et Supervision Admin », traite la messagerie instantanée via Socket.IO, le système de notifications ciblées et la supervision admin des cours et tests.

- **Le huitième chapitre**, « Sprint 6 — Business Intelligence, Gamification et Soutenance », couvre les tableaux de bord analytiques (BI), le système de gamification, le centre d'aide, l'environnement de développement et les technologies utilisées.

---

# Chapitre 1 : Cadre général du projet

## Introduction

Ce premier chapitre a pour objectif de présenter le cadre général dans lequel s'inscrit notre projet de fin d'études. Nous commençons par la présentation de l'entreprise d'accueil **Smart Tech Mahdia**, puis nous définissons la problématique, réalisons une étude de l'existant et présentons la solution proposée ainsi que la méthodologie de travail adoptée.

## 1.1 Présentation de l'entreprise d'accueil

**Smart Tech Mahdia** est une entreprise technologique basée à Mahdia, Tunisie, spécialisée dans le développement de solutions numériques innovantes. L'entreprise intervient dans plusieurs domaines :

- **Développement web et mobile** : Conception et réalisation d'applications sur mesure
- **Solutions e-learning** : Plateformes éducatives intégrant les dernières technologies
- **Conseil en transformation numérique** : Accompagnement des entreprises dans leur digitalisation
- **Intelligence artificielle** : Intégration de solutions IA dans les produits numériques

> *Figure 1 : Logo de Smart Tech Mahdia*

| Information | Détail |
|-------------|--------|
| **Nom** | Smart Tech Mahdia |
| **Siège social** | Mahdia, Tunisie |
| **Adresse email** | smart.tech.mahdia@gmail.com |
| **Téléphone** | +216 40 507 793 |
| **Domaines d'activité** | Développement web/mobile, e-learning, IA |

*Tableau 1 : Fiche d'identité de Smart Tech Mahdia*

## 1.2 Présentation du projet

### 1.2.1 Cadre du projet

Notre projet de fin d'études s'inscrit dans le cadre de l'obtention de la licence en informatique à l'Institut Supérieur d'Informatique de Mahdia (ISIMA). Il a été réalisé au sein de l'entreprise **Smart Tech Mahdia** durant l'année universitaire 2024/2025.

Le projet consiste à concevoir et développer **EDU PLUS Academy**, une plateforme web e-learning complète intégrant :
- Un système d'inscription et d'authentification sécurisé
- Une gestion de packs d'apprentissage par cycles éducatifs et langues
- Un espace formateur avec création de cours multimédia
- Un espace étudiant avec suivi de progression
- Un système de quiz et d'évaluations avec génération par IA
- Un tableau de bord administrateur complet
- Une messagerie en temps réel
- Des sessions live via Jitsi Meet
- Un chatbot IA pédagogique et des recommandations personnalisées
- Un système de gamification (XP, niveaux, badges, classement)
- Un module de Business Intelligence

### 1.2.2 Objectifs du projet

Les objectifs principaux du projet sont :

1. **Centraliser** l'ensemble du processus pédagogique sur une seule plateforme
2. **Offrir** une expérience utilisateur moderne et intuitive pour les trois acteurs (administrateur, formateur, étudiant)
3. **Automatiser** l'évaluation initiale des étudiants en langues grâce à l'intelligence artificielle
4. **Faciliter** la communication entre formateurs et étudiants en temps réel
5. **Permettre** un suivi détaillé de la progression des étudiants
6. **Gérer** les abonnements et les paiements de manière structurée
7. **Motiver** les apprenants grâce à un système de gamification complet
8. **Analyser** les performances pédagogiques et financières via un module Business Intelligence

## 1.3 Problématique

Le système éducatif tunisien fait face à plusieurs défis majeurs :

- **Manque de centralisation** : Les contenus pédagogiques sont dispersés entre plusieurs supports (papier, fichiers PDF, groupes Facebook), rendant difficile l'accès structuré au savoir.
- **Absence de suivi personnalisé** : Les formateurs ne disposent pas d'outils efficaces pour suivre individuellement la progression de chaque étudiant.
- **Communication fragmentée** : Les échanges entre formateurs et étudiants se font via des canaux non sécurisés et non structurés (WhatsApp, Facebook Messenger).
- **Évaluation initiale inexistante** : Il n'existe pas de mécanisme automatisé pour évaluer le niveau des étudiants, particulièrement en langues étrangères.
- **Gestion administrative complexe** : La gestion des inscriptions, des groupes, des emplois du temps et des paiements se fait essentiellement de manière manuelle.
- **Faible engagement des apprenants** : L'absence de mécanismes de motivation réduit la persévérance des étudiants dans leur parcours d'apprentissage.

## 1.4 Étude de l'existant

Avant de proposer notre solution, nous avons étudié les plateformes e-learning existantes sur le marché afin d'identifier leurs forces et leurs limites.

### 1.4.1 Solutions internationales

| Plateforme | Points forts | Limites |
|------------|-------------|---------|
| **Moodle** | Open source, personnalisable, large communauté | Interface vieillissante, complexité de configuration, non adapté au contexte tunisien |
| **Google Classroom** | Gratuit, intégration Google, simple d'utilisation | Fonctionnalités limitées, pas de gestion d'abonnements, pas de test de placement |
| **Udemy / Coursera** | Contenu riche, certifications reconnues | Modèle marketplace inadapté aux établissements locaux, coût élevé, pas de gestion de groupes |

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
| Gamification (XP, badges, classement) | Via plugin | ✘ | ✘ | **✔** |
| Chatbot IA pédagogique | ✘ | ✘ | ✘ | **✔** |
| Business Intelligence | ✘ | ✘ | ✘ | **✔** |

## 1.5 Solution proposée

**EDU PLUS Academy** est notre réponse à ces problématiques. Il s'agit d'une plateforme web e-learning complète qui offre :

1. **Un système de packs structuré** adapté au système éducatif tunisien :
   - **Packs académiques** : Primaire (3ème – 6ème), Collège (7ème – 9ème), Secondaire (1ère – Bac)
   - **Packs langues** : Anglais, Français, Espagnol, Allemand, Turc, Italien (niveaux A1 à C2)

2. **Trois espaces dédiés** :
   - **Étudiant** : Inscription, test de placement, consultation de cours, suivi de progression, quiz, gamification
   - **Formateur** : Création de cours multimédia, gestion des quiz, monitoring des étudiants, sessions live
   - **Administrateur** : Gestion des utilisateurs, classes, abonnements, paiements, notifications, statistiques BI

3. **Des fonctionnalités innovantes** :
   - Test de placement linguistique généré par IA (Groq AI / LLaMA 3.3)
   - Génération automatique de quiz depuis un fichier PDF grâce à l'IA
   - Messagerie en temps réel (Socket.IO)
   - Sessions live intégrées (Jitsi Meet)
   - Chatbot IA contextuel pour l'assistance pédagogique
   - Recommandations IA personnalisées basées sur le profil de l'étudiant
   - Cours multimédia (vidéo, PDF, audio, texte)
   - Système de gamification complet : XP, 6 niveaux, 16 badges, séries d'activité et classement
   - Module Business Intelligence avec indicateurs de performance avancés

## 1.6 Méthodologie de travail

### 1.6.1 Méthodes Agiles

Les méthodes Agiles sont des approches de gestion de projet et de développement logiciel fondées sur des cycles itératifs et incrémentaux. Elles privilégient la collaboration, l'adaptabilité et la livraison continue de valeur. Contrairement aux approches traditionnelles en cascade, les méthodes Agiles permettent de s'adapter rapidement aux changements de besoins et de livrer régulièrement des incréments fonctionnels du produit.

### 1.6.2 Pourquoi SCRUM ?

Parmi les méthodes Agiles, nous avons choisi **SCRUM** pour les raisons suivantes :
- **Flexibilité** : Capacité d'adaptation aux changements de spécifications
- **Transparence** : Visibilité permanente sur l'avancement du projet
- **Itérations courtes** : Livraison régulière de fonctionnalités utilisables (sprints de 2 à 2,5 semaines)
- **Rétroaction continue** : Amélioration continue basée sur les retours
- **Organisation par fonctionnalité** : Chaque sprint construit un flux fonctionnel complet traversant les trois espaces (formateur, étudiant, administrateur)

### 1.6.3 Les rôles SCRUM dans notre projet

| Rôle | Membre | Responsabilité |
|------|--------|----------------|
| **Product Owner** | Encadrant Smart Tech | Définition des besoins et priorisation du backlog |
| **Scrum Master** | Encadrant ISIMA | Facilitation, suivi méthodologique |
| **Équipe de développement** | Ahmed Khalil LOUKIL & Mohamed Aziz MASRI | Conception, développement et tests |

### 1.6.4 Langage de modélisation : UML

Pour la modélisation de notre système, nous avons utilisé le langage **UML** (Unified Modeling Language) qui est le standard de modélisation en génie logiciel. Les diagrammes utilisés incluent :
- Diagrammes de cas d'utilisation (global et détaillé par sprint)
- Diagrammes de séquence système détaillés
- Diagramme de classe global

> *Figure 2 : Cycle de vie SCRUM*

## Conclusion

Dans ce chapitre, nous avons présenté le cadre général de notre projet, identifié la problématique du marché éducatif tunisien et justifié notre choix méthodologique. L'étude de l'existant a confirmé qu'aucune solution actuelle ne couvre l'ensemble des besoins identifiés, ce qui légitime pleinement le développement d'EDU PLUS Academy. Le chapitre suivant sera consacré à l'analyse et la spécification détaillée des besoins de notre application.

---

# Chapitre 2 : Sprint 0 — Analyse et spécification des besoins

## Introduction

Le Sprint 0 constitue la phase préparatoire de notre projet. Il est consacré à l'analyse approfondie des besoins, la définition de l'architecture technique, la conception du modèle de données et la planification du backlog produit. Ce sprint pose les fondations sur lesquelles repose l'ensemble du développement.

## 2.1 Identification des acteurs

Notre plateforme EDU PLUS Academy met en interaction trois acteurs principaux :

| Acteur | Description |
|--------|-------------|
| **Étudiant** | Utilisateur principal qui s'inscrit, passe le test de placement, consulte les cours, suit sa progression, passe des quiz, communique avec ses formateurs et consulte son classement de gamification |
| **Formateur** | Enseignant qui crée et gère les cours multimédia, crée des quiz (avec assistance IA), anime les sessions live, suit la progression de ses étudiants et communique avec eux |
| **Administrateur** | Gestionnaire qui supervise l'ensemble de la plateforme : utilisateurs, packs, classes, abonnements, paiements, notifications, tests de placement et statistiques BI |

*Tableau 2 : Identification des acteurs*

## 2.2 Spécification des besoins fonctionnels

### 2.2.1 Besoins fonctionnels de l'étudiant

| ID | Besoin fonctionnel |
|----|---------------------|
| BF-E01 | S'inscrire sur la plateforme (nom, email, téléphone, adresse, mot de passe) |
| BF-E02 | Vérifier son email via un code de vérification |
| BF-E03 | S'authentifier avec email et mot de passe |
| BF-E04 | Choisir un ou plusieurs packs d'apprentissage (académique ou langue) |
| BF-E05 | Effectuer le paiement (RIB ou Stripe) |
| BF-E06 | Passer un test de placement linguistique généré par IA |
| BF-E07 | Consulter les cours assignés (vidéo, PDF, audio, texte) |
| BF-E08 | Suivre sa progression (leçons complétées, pourcentage d'avancement) |
| BF-E09 | Passer des quiz d'évaluation |
| BF-E10 | Participer aux sessions live via Jitsi Meet |
| BF-E11 | Communiquer avec les formateurs via la messagerie temps réel |
| BF-E12 | Consulter et modifier son profil |
| BF-E13 | Gérer ses abonnements |
| BF-E14 | Interagir avec le chatbot IA pour l'assistance pédagogique |
| BF-E15 | Recevoir des recommandations IA personnalisées |
| BF-E16 | Consulter son profil de gamification (XP, niveau, badges, classement) |
| BF-E17 | Visualiser le classement (leaderboard) global et par groupe |

*Tableau 3 : Besoins fonctionnels de l'étudiant*

### 2.2.2 Besoins fonctionnels du formateur

| ID | Besoin fonctionnel |
|----|---------------------|
| BF-F01 | S'authentifier sur la plateforme |
| BF-F02 | Consulter son tableau de bord avec statistiques |
| BF-F03 | Créer des cours multimédia (vidéo, PDF, audio, contenu texte riche) |
| BF-F04 | Organiser les cours en modules et leçons structurées |
| BF-F05 | Créer et gérer des quiz d'évaluation |
| BF-F06 | Générer des quiz automatiquement depuis un PDF grâce à l'IA |
| BF-F07 | Suivre la progression de ses étudiants (monitoring) |
| BF-F08 | Consulter les statistiques détaillées des quiz |
| BF-F09 | Planifier et animer des sessions live (Jitsi Meet) |
| BF-F10 | Communiquer avec les étudiants via la messagerie temps réel |
| BF-F11 | Gérer son profil et ses spécialisations |
| BF-F12 | Publier ou dépublier ses cours |

*Tableau 4 : Besoins fonctionnels du formateur*

### 2.2.3 Besoins fonctionnels de l'administrateur

| ID | Besoin fonctionnel |
|----|---------------------|
| BF-A01 | S'authentifier sur le tableau de bord administrateur |
| BF-A02 | Gérer les utilisateurs (CRUD, vérification, changement de rôle) |
| BF-A03 | Gérer les packs d'apprentissage |
| BF-A04 | Gérer les niveaux et les classes (groupes) |
| BF-A05 | Gérer les abonnements et vérifier les paiements |
| BF-A06 | Affecter les formateurs aux spécialisations et groupes |
| BF-A07 | Gérer les tests de placement linguistique |
| BF-A08 | Superviser les cours publiés |
| BF-A09 | Envoyer des notifications ciblées aux utilisateurs |
| BF-A10 | Consulter le tableau de bord Business Intelligence |
| BF-A11 | Analyser les performances financières, pédagogiques et les taux d'inscription |
| BF-A12 | Gérer son profil administrateur |

*Tableau 5 : Besoins fonctionnels de l'administrateur*

## 2.3 Spécifications des besoins non fonctionnels

| Critère | Description |
|---------|-------------|
| **Performance** | Temps de chargement des pages inférieur à 2 secondes, support de connexions simultanées via Socket.IO |
| **Sécurité** | Authentification JWT, hashage bcrypt des mots de passe, middleware de protection des routes par rôle, validation des entrées, en-têtes HTTP sécurisés avec Helmet |
| **Ergonomie** | Interface responsive (mobile, tablette, desktop), design moderne avec Tailwind CSS, animations fluides avec Framer Motion, mode sombre/clair |
| **Extensibilité** | Architecture modulaire permettant l'ajout de nouvelles fonctionnalités sans refonte majeure |
| **Disponibilité** | Application accessible en permanence via déploiement cloud (base de données hébergée sur Neon) |
| **Fiabilité** | Gestion d'erreurs robuste, validation des données côté client et côté serveur |
| **Maintenabilité** | Code TypeScript typé, architecture MVC côté backend, composants React réutilisables côté frontend |

*Tableau 6 : Besoins non fonctionnels*

## 2.4 Architecture technique

### 2.4.1 Style architectural : Architecture trois-tiers

Notre application suit une architecture **trois-tiers** :

1. **Couche Présentation (Frontend)** : Application React SPA (Single Page Application) avec TypeScript, Vite comme outil de build, et Tailwind CSS pour le design.

2. **Couche Métier (Backend)** : Serveur Express.js avec TypeScript, implémentant une architecture MVC (Model-View-Controller) via les controllers et routes. Le serveur inclut également un serveur Socket.IO pour la communication en temps réel.

3. **Couche Données** : Base de données PostgreSQL hébergée sur Neon Cloud, accédée via Prisma ORM (Object-Relational Mapping) avec un schéma déclaratif de 28 modèles.

> *Figure 3 : Architecture trois-tiers de l'application*

### 2.4.2 Architecture technique détaillée

```
┌───────────────────────────────────────────────────────────┐
│                    FRONTEND (Client)                       │
│  React 19 + TypeScript + Vite + Tailwind CSS              │
│  ┌────────────────┐ ┌──────────┐ ┌───────────────────┐   │
│  │ 33 Composants  │ │ 36 Pages │ │ Contexts/Services │   │
│  │ réutilisables  │ │          │ │ Auth, Socket, API  │   │
│  └────────────────┘ └──────────┘ └───────────────────┘   │
└────────────────────────────┬──────────────────────────────┘
                             │ HTTP REST / WebSocket (Socket.IO)
┌────────────────────────────┴──────────────────────────────┐
│                    BACKEND (Serveur)                        │
│  Node.js + Express.js + TypeScript + Socket.IO             │
│  ┌───────────────┐ ┌────────────┐ ┌──────────────────┐   │
│  │ 17 Controllers│ │ 17 Routes  │ │ Middlewares       │   │
│  │               │ │            │ │ Auth, Upload, CORS│   │
│  └───────────────┘ └────────────┘ └──────────────────┘   │
│  ┌───────────────────────────────────────────────────┐   │
│  │ Services : Gamification, IA (Groq), Notifications  │   │
│  └───────────────────────────────────────────────────┘   │
└────────────────────────────┬──────────────────────────────┘
                             │ Prisma ORM
┌────────────────────────────┴──────────────────────────────┐
│                    BASE DE DONNÉES                          │
│  PostgreSQL (Neon Cloud) — 28 modèles Prisma               │
│  ┌────────────────────────────────────────────────────┐   │
│  │ Services externes :                                 │   │
│  │ • Groq AI (LLaMA 3.3 70B) — IA générative          │   │
│  │ • Jitsi Meet — Vidéoconférence                      │   │
│  │ • Stripe — Paiement en ligne                        │   │
│  │ • Nodemailer — Envoi d'emails                       │   │
│  └────────────────────────────────────────────────────┘   │
└───────────────────────────────────────────────────────────┘
```

> *Figure 4 : Architecture technique détaillée*

## 2.5 Modèle de données — Diagramme de classe global

Notre base de données PostgreSQL comprend **28 modèles Prisma** interconnectés. Le tableau suivant présente les modèles principaux :

| Modèle | Description | Champs clés |
|--------|-------------|-------------|
| **User** | Utilisateur (tous rôles) | id, email, password, fullName, role (STUDENT/TRAINER/ADMIN), isVerified, phone, address, avatar, bio |
| **Pack** | Pack d'apprentissage | id, name, description, category, hours, price, icon |
| **Level** | Niveau éducatif | id, name, category (PRIMARY/COLLEGE/SECONDARY/LANGUAGE), order |
| **Group** | Groupe / classe | id, name, capacity, currentCount, isIndividual, levelId, packId |
| **Course** | Cours | id, title, description, published, authorId, levelId, packId, type, category, language, languageLevel, subject |
| **Lesson** | Leçon d'un cours | id, title, content, type (VIDEO/PDF/AUDIO/TEXT), fileUrl, courseId, order |
| **Enrollment** | Inscription cours | id, userId, courseId, completedAt |
| **LessonProgress** | Progression leçon | id, userId, lessonId, completed, completedAt |
| **Quiz** | Quiz d'évaluation | id, title, courseId, groupId, trainerId, questions (JSON) |
| **QuizAttempt** | Tentative de quiz | id, quizId, studentId, answers (JSON), score, submittedAt |
| **UserSubscription** | Abonnement | id, userId, packId, type (GROUP/INDIVIDUAL), status, startDate, endDate, amount |
| **TrainerSpecialization** | Spécialisation formateur | id, trainerId, subject, language, languageLevel |
| **LiveSession** | Session live | id, title, scheduledAt, trainerId, groupId, jitsiRoomName, status |
| **Conversation** | Conversation messagerie | id, participants (relation), messages (relation) |
| **Message** | Message | id, content, senderId, conversationId, fileUrl, createdAt |
| **Notification** | Notification | id, title, content, targetType, senderId, read |
| **UserGamification** | Profil de gamification | id, userId, totalXp, currentStreak, longestStreak, lessonsCompleted, coursesCompleted, quizzesCompleted |
| **Achievement** | Définition de badge | id, key, title, description, icon, xpReward, category, threshold |
| **UserAchievement** | Badge débloqué | id, userId, achievementId, unlockedAt |
| **LanguageTestResult** | Résultat test placement | id, userId, language, detectedLevel, score |

*Tableau 7 : Modèles principaux de la base de données*

> *Figure 5 : Diagramme de classe global*

## 2.6 Backlog du produit

Le tableau ci-dessous présente le backlog du produit, organisé par fonctionnalité avec les priorités associées :

| ID | Fonctionnalité | User Story | Priorité |
|----|----------------|------------|----------|
| US01 | S'inscrire | En tant que visiteur, je souhaite m'inscrire sur la plateforme en fournissant mes informations personnelles | Forte |
| US02 | Vérifier email | En tant qu'utilisateur inscrit, je souhaite vérifier mon email via un code reçu par mail | Forte |
| US03 | S'authentifier | En tant qu'utilisateur, je souhaite me connecter avec mon email et mon mot de passe | Forte |
| US04 | Choisir un pack | En tant qu'étudiant, je souhaite choisir un pack d'apprentissage (académique ou langue) | Forte |
| US05 | Payer l'abonnement | En tant qu'étudiant, je souhaite payer via RIB ou Stripe pour activer mon abonnement | Forte |
| US06 | Créer un cours | En tant que formateur, je souhaite créer un cours multimédia avec des leçons | Forte |
| US07 | Consulter un cours | En tant qu'étudiant, je souhaite consulter les cours assignés et suivre ma progression | Forte |
| US08 | Créer un quiz | En tant que formateur, je souhaite créer des quiz manuellement ou via l'IA depuis un PDF | Forte |
| US09 | Passer un quiz | En tant qu'étudiant, je souhaite passer un quiz et consulter mes résultats | Forte |
| US10 | Test de placement | En tant qu'étudiant langue, je souhaite passer un test de placement IA pour déterminer mon niveau | Forte |
| US11 | Envoyer un message | En tant qu'utilisateur, je souhaite communiquer en temps réel avec les membres de mon groupe | Forte |
| US12 | Animer une session live | En tant que formateur, je souhaite planifier et animer des sessions vidéo avec mes étudiants | Forte |
| US13 | Chatbot IA | En tant qu'étudiant, je souhaite poser des questions au chatbot IA sur le contenu du cours | Moyenne |
| US14 | Recommandations IA | En tant qu'étudiant, je souhaite recevoir des recommandations personnalisées | Moyenne |
| US15 | Gérer les utilisateurs | En tant qu'admin, je souhaite gérer les comptes utilisateurs (CRUD, vérification) | Forte |
| US16 | Gérer les classes | En tant qu'admin, je souhaite gérer les groupes et affecter les étudiants | Forte |
| US17 | Gérer les paiements | En tant qu'admin, je souhaite vérifier et approuver les paiements manuels (RIB) | Forte |
| US18 | Envoyer des notifications | En tant qu'admin, je souhaite envoyer des notifications ciblées | Moyenne |
| US19 | Business Intelligence | En tant qu'admin, je souhaite consulter les KPIs et statistiques avancées | Moyenne |
| US20 | Gamification | En tant qu'étudiant, je souhaite gagner des XP, des badges et consulter le classement | Moyenne |
| US21 | Centre d'aide | En tant qu'utilisateur, je souhaite accéder à une FAQ interactive et aux contacts | Faible |

*Tableau 8 : Backlog du produit*

## 2.7 Planning et découpage en sprints

Le projet est organisé en **6 sprints de développement** précédés d'un Sprint 0 de conception, pour une durée totale d'environ 15,5 semaines. L'organisation suit une logique fonctionnelle : chaque sprint construit un flux complet traversant les différents acteurs.

| Sprint | Durée | SP | Focus Principal |
|--------|-------|-----|------------------|
| **Sprint 0** | 2 sem. | 41 SP | Analyse, conception, architecture |
| **Sprint 1** | 2 sem. | 49 SP | Espace Visiteur (Landing Page) et Authentification de base |
| **Sprint 2** | 2 sem. | 81 SP | Espace Administrateur (Base), Gestion des utilisateurs/classes et Inscriptions/Paiement |
| **Sprint 3** | 2,5 sem. | 121 SP | Cours (Formateur crée → Étudiant consulte), Sessions Live Jitsi et Profils |
| **Sprint 4** | 2,5 sem. | 86 SP | Quiz, Évaluations, Test de placement et Intelligence Artificielle (4 fonctionnalités IA) |
| **Sprint 5** | 2 sem. | 42 SP | Messagerie temps réel, Notifications et Supervision Admin |
| **Sprint 6** | 2,5 sem. | 109 SP | Business Intelligence, Gamification, Polissage et Soutenance |
| **TOTAL** | **~15,5 sem.** | **529 SP** | |

*Tableau 9 : Découpage en sprints*

> *Figure 6 : Découpage du projet en sprints*

## Conclusion

Au cours de ce chapitre, nous avons défini les spécifications fonctionnelles et non fonctionnelles de notre application, identifié les trois acteurs principaux, conçu l'architecture technique trois-tiers et planifié le découpage en sprints selon une logique fonctionnelle. Le backlog du produit, composé de 21 User Stories, est organisé par priorité pour guider le développement. Dans le chapitre suivant, nous entamons la réalisation du premier sprint consacré à l'espace visiteur et l'authentification.

---

# Chapitre 3 : Sprint 1 — Espace Visiteur et Authentification

## Introduction

Ce chapitre présente la réalisation du premier sprint de notre projet. Il constitue le point d'entrée de l'application : les visiteurs découvrent l'offre de la plateforme à travers les pages publiques (Landing Page, Packs, Offres, À propos) et créent leur compte via le système d'authentification de base.

> 💡 **Logique fonctionnelle :** Avant de construire les fonctionnalités internes, il est indispensable que les visiteurs puissent découvrir la plateforme et s'inscrire. Ce sprint met en place la vitrine et l'authentification de base.

## 3.1 Backlog du Sprint 1

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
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

*Tableau 10 : Backlog du Sprint 1*

## 3.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 3.2.1 Diagramme de cas d'utilisation global — Sprint 1

Le diagramme de cas d'utilisation global du Sprint 1 illustre les interactions entre le visiteur et le système pour les fonctionnalités de découverte de la plateforme et d'authentification de base.

> *Figure 7 : Diagramme de cas d'utilisation global — Sprint 1*

### 3.2.2 Le cas d'utilisation « S'inscrire »

> *Figure 8 : Diagramme du cas d'utilisation « S'inscrire »*

| Cas d'utilisation | S'inscrire sur la plateforme |
|-------------------|------------------------------|
| **Acteurs** | Visiteur (futur étudiant) |
| **Pré-condition** | Le visiteur n'a pas de compte |
| **Post-condition** | Un compte étudiant est créé et un code de vérification est envoyé par email |
| **Scénario principal** | 1. Le visiteur accède au modal d'inscription |
| | 2. Le système affiche le formulaire avec sélection de rôle |
| | 3. Le visiteur saisit son nom complet, email, téléphone, adresse et mot de passe |
| | 4. Le système valide les données en temps réel |
| | 5. Le visiteur soumet le formulaire |
| | 6. Le système crée le compte, hashe le mot de passe (bcrypt), envoie un code de vérification par email (Nodemailer) |
| | 7. Confirmation avec redirection vers la page de vérification |
| **Scénario alternatif** | Si l'email existe déjà, le système affiche une erreur |
| | Si les données sont invalides, le système indique les champs erronés |

*Tableau 11 : Description textuelle « S'inscrire »*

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
| | 5. L'utilisateur est redirigé vers son dashboard selon son rôle (STUDENT, TRAINER, ADMIN) |
| **Scénario alternatif** | Si les identifiants sont incorrects, un message d'erreur est affiché |
| | Si le compte n'est pas vérifié, redirection vers la page de vérification |

*Tableau 12 : Description textuelle « S'authentifier »*

## 3.3 Diagrammes de séquence

### 3.3.1 Diagramme de séquence « S'inscrire »

1. **Visiteur** → remplit le formulaire dans le **Modal AuthModal** (Frontend React)
2. **Frontend** → POST `/api/auth/register` avec les données du profil vers le **Backend Express**
3. **Backend** → valide les données et vérifie l'unicité de l'email
4. **Backend** → hashe le mot de passe avec **bcrypt** (10 salt rounds)
5. **Backend** → crée l'utilisateur dans **PostgreSQL** via **Prisma**
6. **Backend** → génère un code de vérification à 6 chiffres et l'envoie via **Nodemailer**
7. **Backend** → génère un **token JWT** signé et le retourne au Frontend
8. **Frontend** → stocke le token dans localStorage, redirige vers la page de vérification

> *Figure 10 : Diagramme de séquence « S'inscrire »*

### 3.3.2 Diagramme de séquence « S'authentifier »

1. **Utilisateur** → saisit email/mot de passe dans le **Modal AuthModal**
2. **Frontend** → POST `/api/auth/login` avec email et mot de passe
3. **Backend** → vérifie l'existence de l'utilisateur dans **PostgreSQL** via Prisma
4. **Backend** → compare le mot de passe avec le hash stocké via **bcrypt**
5. **Backend** → génère un **token JWT** avec le userId et le rôle
6. **Backend** → retourne le token et les informations utilisateur
7. **Frontend** → stocke le token dans **localStorage**
8. **Frontend** → redirige vers le dashboard selon le rôle (STUDENT → /student, TRAINER → /trainer, ADMIN → /admin)

> *Figure 11 : Diagramme de séquence « S'authentifier »*

## 3.4 Codage et tests

### 3.4.1 Technologies spécifiques au Sprint 1

- **Animations** : Framer Motion (animations déclaratives pour React)
- **Authentification** : JSON Web Token (JWT) pour les sessions stateless
- **Hashage** : bcrypt (10 salt rounds pour le hashage des mots de passe)
- **Email** : Nodemailer (envoi du code de vérification)
- **Routage** : React Router DOM 7 (SPA avec routes protégées)

### 3.4.2 Interfaces réalisées

**Landing Page**

La page d'accueil présente la plateforme avec :
- Hero Section avec animation Aurora et CTA d'inscription
- Section Ecosystem présentant les différentes spécialités
- Section Features avec les fonctionnalités clés
- Carrousel d'images (HeroCarousel)
- Testimonials et statistiques de la plateforme
- Footer avec informations de contact et liens utiles

> *Figure 12 : Interface — Landing Page*

**Page Packs d'apprentissage**

Interface de présentation des packs avec :
- Cartes interactives pour chaque pack (Primaire, Collège, Secondaire, Langues)
- Affichage des prix et des spécialités incluses
- Bouton d'inscription rapide

> *Figure 13 : Interface — Page Packs*

**Modal d'authentification**

Interface d'authentification avec :
- Basculement Login/Register
- Sélection du rôle (Étudiant/Formateur) lors de l'inscription
- Validation des champs en temps réel
- Affichage des erreurs serveur

> *Figure 14 : Interface — Modal d'authentification*

**Page de vérification email**

Interface de vérification avec :
- Saisie du code à 6 chiffres
- Bouton de renvoi du code
- Redirection automatique après vérification réussie

> *Figure 15 : Interface — Page de vérification email*

## Conclusion

Ce premier sprint a posé les fondations de la plateforme avec un espace visiteur attrayant et un système d'authentification robuste. Les pages publiques présentent l'offre de la plateforme de manière professionnelle, et le flux d'inscription avec vérification par email garantit la qualité des comptes créés. Le chapitre suivant sera consacré à l'espace administrateur et au flux d'inscription complet avec paiement.

---

# Chapitre 4 : Sprint 2 — Espace Administrateur (Base) et Inscriptions

## Introduction

Le deuxième sprint permet à l'administrateur de configurer la plateforme tôt dans le cycle de développement et finalise le flux d'inscription et de paiement pour les étudiants. Avant de créer des cours, l'administrateur doit pouvoir valider les formateurs, gérer les utilisateurs et structurer les classes/groupes. Parallèlement, l'étudiant finalise son processus d'inscription par le choix d'un pack et le paiement.

> 💡 **Logique fonctionnelle :** L'administrateur configure la plateforme (validation des formateurs, création des classes/groupes). L'étudiant finalise son inscription par le paiement et est automatiquement affecté à un groupe.

## 4.1 Backlog du Sprint 2

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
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

*Tableau 13 : Backlog du Sprint 2*

## 4.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 4.2.1 Diagramme de cas d'utilisation global — Sprint 2

> *Figure 16 : Diagramme de cas d'utilisation global — Sprint 2*

### 4.2.2 Le cas d'utilisation « Gérer les utilisateurs » (Admin)

> *Figure 17 : Diagramme du cas d'utilisation « Gérer les utilisateurs »*

| Cas d'utilisation | Gérer les utilisateurs |
|-------------------|------------------------|
| **Acteurs** | Administrateur |
| **Pré-condition** | L'administrateur est authentifié avec le rôle ADMIN |
| **Post-condition** | Les utilisateurs sont gérés (créés, modifiés, vérifiés, supprimés) |
| **Scénario principal** | 1. L'admin accède à la page Gestion des Utilisateurs |
| | 2. Le système affiche le tableau des utilisateurs avec filtres (rôle, statut) |
| | 3. L'admin peut créer, modifier, vérifier ou supprimer un utilisateur |
| | 4. L'admin peut gérer les spécialisations des formateurs |
| | 5. L'admin peut rechercher un utilisateur par nom ou email |
| **Scénario alternatif** | L'admin ne peut pas supprimer son propre compte |

*Tableau 14 : Description textuelle « Gérer les utilisateurs »*

### 4.2.3 Le cas d'utilisation « Gérer les classes » (Admin)

> *Figure 18 : Diagramme du cas d'utilisation « Gérer les classes »*

| Cas d'utilisation | Gérer les classes et groupes |
|-------------------|-------------------------------|
| **Acteurs** | Administrateur |
| **Pré-condition** | L'administrateur est authentifié avec le rôle ADMIN |
| **Post-condition** | Les groupes sont créés/modifiés et les étudiants sont affectés |
| **Scénario principal** | 1. L'admin accède à la page ClassManagement |
| | 2. Le système affiche les niveaux avec leurs groupes et le nombre d'étudiants |
| | 3. L'admin peut créer un nouveau groupe pour un niveau donné |
| | 4. L'admin peut affecter des étudiants non assignés aux groupes |
| | 5. L'admin peut consulter les détails d'un groupe (étudiants, formateur, cours) |
| | 6. L'admin peut créer des groupes individuels (isIndividual) pour les abonnements individuels |
| | 7. L'admin peut affecter des formateurs aux spécialisations et groupes |
| **Scénario alternatif** | Si un groupe est plein (capacity atteinte), le système suggère d'en créer un nouveau |

*Tableau 15 : Description textuelle « Gérer les classes »*

### 4.2.4 Le cas d'utilisation « S'inscrire et payer » (Étudiant)

> *Figure 19 : Diagramme du cas d'utilisation « S'inscrire et payer »*

| Cas d'utilisation | S'inscrire et payer un pack |
|-------------------|-----------------------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est authentifié et son email est vérifié |
| **Post-condition** | L'abonnement est activé et l'étudiant est assigné à un groupe |
| **Scénario principal** | 1. L'étudiant accède à la page d'inscription multi-étapes |
| | 2. **Étape 1 (Profil)** : Saisie des informations complémentaires |
| | 3. **Étape 2 (Packs)** : Sélection d'un ou plusieurs packs d'apprentissage |
| | 4. Le système calcule le prix total |
| | 5. L'étudiant choisit le mode de paiement (Stripe ou RIB) |
| | 6. Le paiement est traité (automatiquement via Stripe ou manuellement via RIB) |
| | 7. **Étape 3 (Succès)** : Confirmation avec animation de succès |
| | 8. L'étudiant est automatiquement assigné à un groupe disponible |
| **Scénario alternatif** | Pour le paiement RIB, l'admin vérifie manuellement la preuve de paiement |

*Tableau 16 : Description textuelle « S'inscrire et payer »*

## 4.3 Diagrammes de séquence

### 4.3.1 Diagramme de séquence « Gestion des classes (Admin) »

1. **Admin** → accède à ClassManagement depuis le **Dashboard Admin**
2. **Frontend** → GET `/api/admin/levels` (niveaux avec groupes et compteurs)
3. **Frontend** → GET `/api/admin/users?unassigned=true` (étudiants non affectés)
4. **Backend** → retourne les données agrégées depuis **PostgreSQL** via Prisma
5. **Admin** → sélectionne un niveau et un groupe
6. **Admin** → affecte un étudiant au groupe
7. **Frontend** → POST `/api/admin/groups/:id/assign` avec l'userId
8. **Backend** → vérifie la capacité du groupe
9. **Backend** → ajoute l'étudiant au groupe et incrémente le compteur

> *Figure 20 : Diagramme de séquence « Gestion des classes (Admin) »*

### 4.3.2 Diagramme de séquence « Paiement Stripe »

1. **Étudiant** → sélectionne les packs et clique sur « Payer par Stripe »
2. **Frontend** → POST `/api/subscriptions/create-checkout` avec les packs sélectionnés
3. **Backend** → crée une session **Stripe Checkout** avec les montants
4. **Backend** → retourne l'URL de la session Stripe au Frontend
5. **Frontend** → redirige l'étudiant vers la page de paiement **Stripe**
6. **Stripe** → traite le paiement et envoie un **webhook** au Backend
7. **Backend** → reçoit le webhook `checkout.session.completed`
8. **Backend** → active l'abonnement (status: ACTIVE) dans **UserSubscription**
9. **Backend** → assigne automatiquement l'étudiant à un groupe disponible

> *Figure 21 : Diagramme de séquence « Paiement Stripe »*

## 4.4 Codage et tests

### 4.4.1 Technologies spécifiques au Sprint 2

- **Frontend** : React 19, TypeScript, Tailwind CSS, Framer Motion
- **Backend** : Express.js, Stripe SDK (paiements), Multer (upload preuve RIB)
- **Base de données** : PostgreSQL via Prisma ORM

### 4.4.2 Interfaces réalisées

**Tableau de bord administrateur (AdminDashboard)**

Dashboard complet avec navigation entre tous les modules :
- **AdminOverview** : KPIs globaux (étudiants, formateurs, cours, revenus) avec cartes animées
- **Gestion des utilisateurs** : Tableau CRUD avec filtres par rôle/statut, recherche, vérification
- **Profil Admin** : Page de gestion du profil administrateur

> *Figure 22 : Interface — Tableau de bord administrateur*

**Gestion des classes (ClassManagement)**

Interface d'administration avancée avec :
- Vue hiérarchique : Niveaux > Groupes > Étudiants
- Création de groupes par niveau et par pack
- Affectation visuelle des étudiants aux groupes
- Badges visuels : groupes individuels en violet, groupes pleins en rouge
- Support des groupes individuels (isIndividual) pour les abonnements individuels
- Filtres par pack, niveau et type d'abonnement

> *Figure 23 : Interface — Gestion des classes*

**Page d'inscription multi-étapes**

Le formulaire d'inscription en 3 étapes avec animations Framer Motion :
1. **Étape Profil** : Saisie des informations personnelles avec validation en temps réel
2. **Étape Packs** : Sélection visuelle des packs (grille de cartes avec icônes, prix, descriptions), choix individuel/groupe, calcul automatique du prix total
3. **Étape Succès** : Confirmation de création du compte avec animation de succès

> *Figure 24 : Interface — Page d'inscription multi-étapes*

**Paiement et vérification**

Deux modes de paiement sont proposés :
- **Stripe** : Paiement sécurisé en ligne avec vérification automatique
- **RIB** : Upload de la preuve de paiement pour vérification manuelle par l'administrateur

Interface de gestion des paiements côté Admin :
- Tableau des paiements en attente de vérification
- Approbation ou rejet des paiements RIB
- Historique des paiements validés

> *Figure 25 : Interface — Paiement et vérification*

## Conclusion

Ce deuxième sprint a mis en place les fondations administratives de la plateforme et finalisé le flux d'inscription des étudiants. L'administrateur dispose désormais d'un dashboard complet pour gérer les utilisateurs, les classes et les paiements. Les étudiants peuvent s'inscrire, choisir leurs packs et payer via Stripe ou RIB. Le chapitre suivant sera consacré au cœur pédagogique : la création et consultation de cours, les sessions live et les profils.

---

# Chapitre 5 : Sprint 3 — Espace Formateur et Étudiant (Cours, Sessions Live et Profils)

## Introduction

Le troisième sprint constitue le cœur pédagogique de la plateforme. Les utilisateurs sont validés et affectés à leurs classes. Les formateurs peuvent désormais créer du contenu ciblé et animer des sessions en direct, et les étudiants peuvent consulter les cours et rejoindre les sessions live. Ce sprint construit les dashboards (formateur et étudiant), les profils, le flux complet des cours et les sessions live vidéo via Jitsi Meet.

## 5.1 Backlog du Sprint 3

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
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

*Tableau 17 : Backlog du Sprint 3*

## 5.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 5.2.1 Diagramme de cas d'utilisation global — Sprint 3

> *Figure 26 : Diagramme de cas d'utilisation global — Sprint 3*

### 5.2.2 Le cas d'utilisation « Créer un cours » (Formateur)

> *Figure 27 : Diagramme du cas d'utilisation « Créer un cours »*

| Cas d'utilisation | Créer un cours multimédia |
|-------------------|------------------------------|
| **Acteurs** | Formateur |
| **Pré-condition** | Le formateur est authentifié et affecté à au moins un groupe via ses spécialisations |
| **Post-condition** | Le cours est créé avec ses leçons et visible pour les étudiants du groupe |
| **Scénario principal** | 1. Le formateur accède au CourseManagementLanding depuis son dashboard |
| | 2. Le système affiche ses missions (spécialisations) et groupes assignés |
| | 3. Le formateur sélectionne une mission et accède à CourseManagement |
| | 4. Le formateur clique sur « Créer un cours » |
| | 5. Le système affiche le formulaire CourseCreator |
| | 6. Le formateur remplit le titre, la description et la vignette |
| | 7. Le formateur ajoute des leçons par type (vidéo, PDF, audio, texte riche) |
| | 8. Le formateur réorganise les leçons par drag-and-drop |
| | 9. Le formateur publie le cours |
| | 10. Le système crée le cours avec les fichiers uploadés via Multer |
| | 11. Le système crée automatiquement les inscriptions (Enrollment) pour les étudiants du groupe |
| **Scénario alternatif** | Le formateur peut sauvegarder en brouillon sans publier |

*Tableau 18 : Description textuelle « Créer un cours »*

### 5.2.3 Le cas d'utilisation « Consulter un cours » (Étudiant)

> *Figure 28 : Diagramme du cas d'utilisation « Consulter un cours »*

| Cas d'utilisation | Consulter un cours |
|-------------------|----------------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est inscrit au cours via son groupe et son abonnement est actif |
| **Post-condition** | L'étudiant a consulté le contenu et sa progression est mise à jour |
| **Scénario principal** | 1. L'étudiant accède à son dashboard |
| | 2. Le système affiche ses cours en cours avec barres de progression |
| | 3. L'étudiant sélectionne un cours |
| | 4. Le système affiche le contenu avec le curriculum en accordéon |
| | 5. L'étudiant consulte une leçon (lecteur vidéo HTML5, visualiseur PDF, lecteur audio) |
| | 6. L'étudiant clique sur « Terminé » ou « Chapitre suivant » |
| | 7. Le système marque la leçon comme complétée dans LessonProgress |
| | 8. La barre de progression du cours est mise à jour |

*Tableau 19 : Description textuelle « Consulter un cours »*

### 5.2.4 Le cas d'utilisation « Sessions live »

> *Figure 29 : Diagramme du cas d'utilisation « Sessions live »*

| Cas d'utilisation | Animer / Rejoindre une session live |
|-------------------|--------------------------------------|
| **Acteurs** | Formateur (anime), Étudiant (rejoint) |
| **Pré-condition** | Le formateur a planifié une session pour un groupe |
| **Post-condition** | La session vidéo est terminée et son statut est mis à jour |
| **Scénario principal** | 1. Le formateur planifie une session (titre, date, heure, groupe) |
| | 2. Le système génère un nom de salle Jitsi unique |
| | 3. Le système notifie les étudiants du groupe de la session planifiée |
| | 4. Le formateur démarre la session (statut → LIVE) |
| | 5. Les étudiants rejoignent la session via le composant JitsiRoom |
| | 6. La vidéoconférence se déroule avec toolbar différenciée (formateur/étudiant) |
| | 7. Le formateur termine la session (statut → COMPLETED) |

*Tableau 20 : Description textuelle « Sessions live »*

## 5.3 Diagrammes de séquence

### 5.3.1 Diagramme de séquence « Créer un cours »

1. **Formateur** → accède au CourseCreator via le **Dashboard Formateur**
2. **Frontend** → GET `/api/trainers/course-context` pour charger les spécialisations et groupes
3. **Backend** → retourne les spécialisations et groupes du formateur via **Prisma**
4. **Formateur** → remplit le formulaire et uploade les fichiers multimédia
5. **Frontend** → POST `/api/courses` avec FormData (multipart/form-data)
6. **Backend** → **Multer** traite les fichiers uploadés (vidéo, PDF, audio)
7. **Backend** → crée le **Course** et les **Lessons** dans PostgreSQL via Prisma
8. **Backend** → crée les **Enrollments** pour tous les étudiants du groupe concerné
9. **Backend** → crée une **Notification** pour les étudiants informés du nouveau cours

> *Figure 30 : Diagramme de séquence « Créer un cours »*

### 5.3.2 Diagramme de séquence « Consulter un cours »

1. **Étudiant** → clique sur un cours dans le **Dashboard Étudiant**
2. **Frontend** → GET `/api/courses/:id` avec le token JWT dans l'en-tête Authorization
3. **Backend** → vérifie l'authentification et l'inscription de l'étudiant via **Enrollment**
4. **Backend** → retourne le cours avec ses leçons et la progression de l'étudiant
5. **Étudiant** → consulte une leçon (lecteur vidéo, visualiseur PDF ou lecteur audio)
6. **Étudiant** → marque la leçon comme terminée
7. **Frontend** → POST `/api/courses/:courseId/lessons/:lessonId/progress`
8. **Backend** → crée ou met à jour l'entrée **LessonProgress** (completed: true) dans PostgreSQL

> *Figure 31 : Diagramme de séquence « Consulter un cours »*

### 5.3.3 Diagramme de séquence « Session live Jitsi »

1. **Formateur** → planifie une session via l'interface Sessions Live
2. **Frontend** → POST `/api/live-sessions` avec titre, date, groupe
3. **Backend** → crée la session avec un nom de salle Jitsi unique
4. **Backend** → notifie les étudiants du groupe via Socket.IO
5. **Formateur** → démarre la session (PUT `/api/live-sessions/:id/start`)
6. **Backend** → met à jour le statut à LIVE
7. **Étudiants** → rejoignent la session via le composant **JitsiRoom** (SDK React)
8. **Formateur** → termine la session (PUT `/api/live-sessions/:id/end`)
9. **Backend** → met à jour le statut à COMPLETED

> *Figure 32 : Diagramme de séquence « Session live Jitsi »*

## 5.4 Codage et tests

### 5.4.1 Technologies spécifiques au Sprint 3

- **Upload de fichiers** : Multer (middleware Express pour multipart/form-data)
- **Drag-and-drop** : @dnd-kit/core et @dnd-kit/sortable (réorganisation des leçons)
- **Lecteur vidéo** : Élément HTML5 `<video>` natif avec contrôles personnalisés
- **Visualiseur PDF** : Intégration avec iframe et élément embed
- **Lecteur audio** : Élément HTML5 `<audio>` avec interface personnalisée
- **Vidéoconférence** : @jitsi/react-sdk (intégration Jitsi Meet)

### 5.4.2 Interfaces réalisées

**Dashboard Formateur**

Le tableau de bord du formateur affiche :
- Statistiques clés (nombre de cours publiés, étudiants suivis, sessions planifiées, quiz créés)
- Liste des missions (spécialisations) avec accès rapide à la gestion des cours
- Calendrier des prochaines sessions live
- Graphiques d'activité et derniers inscrits

> *Figure 33 : Interface — Dashboard formateur*

**Création de cours (CourseCreator)**

Interface complète de création de cours avec :
- Formulaire de métadonnées (titre, description, vignette)
- Ajout de leçons par type (vidéo, PDF, audio, texte riche)
- Upload de fichiers avec barre de progression
- Réorganisation des leçons par drag-and-drop
- Prévisualisation avant publication
- Choix entre publication immédiate et sauvegarde en brouillon

> *Figure 34 : Interface — Création de cours (CourseCreator)*

**Consultation de cours (Étudiant)**

Interface de consultation de cours avec :
- Barre latérale avec liste des leçons et indicateurs de progression (complétée/en cours)
- Zone principale avec le contenu multimédia (vidéo/PDF/audio/texte)
- Bouton « Chapitre suivant » pour naviguer entre les leçons
- Barre de progression globale du cours

> *Figure 35 : Interface — Consultation de cours (Étudiant)*

**Dashboard Étudiant**

Le tableau de bord de l'étudiant affiche :
- KPIs de progression globale (pourcentage de cours complétés, quiz passés)
- Cours en cours avec barres de progression individuelles
- Prochaines sessions live planifiées
- Notifications et messages récents

> *Figure 36 : Interface — Dashboard étudiant*

**Sessions live Jitsi Meet**

Intégration de vidéoconférence avec :
- Interface de planification de sessions (date, heure, durée, groupe)
- Liste des sessions avec statuts visuels : SCHEDULED (à venir), LIVE (en direct), COMPLETED (terminée)
- Composant JitsiRoom intégré avec toolbar différenciée formateur/étudiant
- Génération automatique du nom de salle Jitsi

> *Figure 37 : Interface — Sessions live Jitsi Meet*

## Conclusion

Ce troisième sprint a livré le cœur pédagogique de la plateforme : un système complet de création de cours multimédia côté formateur, une expérience de consultation riche côté étudiant avec suivi de progression en temps réel, et des sessions live via Jitsi Meet. Le chapitre suivant sera consacré au système de quiz, d'évaluations et à l'intégration de l'intelligence artificielle.

---

# Chapitre 6 : Sprint 4 — Quiz, Évaluations et Intelligence Artificielle

## Introduction

Le quatrième sprint étend la dimension pédagogique en ajoutant le système d'évaluation et les fonctionnalités d'intelligence artificielle. Suivant la même logique fonctionnelle, le formateur crée les quiz (avec possibilité de génération automatique par IA depuis un PDF), l'étudiant les passe, et le formateur consulte les statistiques de résultats. Ce sprint inclut également le test de placement linguistique assisté par IA, le chatbot pédagogique EduBot et les recommandations personnalisées.

> 💡 **Logique fonctionnelle :** L'évaluation suit naturellement la consultation des cours. L'IA enrichit l'expérience en générant des quiz depuis des PDF, en évaluant le niveau linguistique des étudiants, en fournissant un assistant contextuel (EduBot) et des recommandations personnalisées.

## 6.1 Backlog du Sprint 4

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
| | **📝 Quiz (Formateur crée → Étudiant passe)** | | | |
| S4-01 | **TrainerQuizManagement** : Interface CRUD quiz, ajout de questions manuelles | Khalil | 8 | Frontend |
| S4-02 | **API Quiz CRUD** : POST/PUT/DELETE quiz, publication, gestion des questions | Khalil | 8 | Backend |
| S4-03 | **Génération IA de Quiz depuis PDF** : Upload PDF, extraction texte, Groq AI | Khalil | 13 | IA |
| S4-04 | **Quiz Analytics Formateur** : Taux de réussite, distribution, questions difficiles | Khalil | 5 | Frontend |
| S4-05 | **QuizPage Étudiant** : Interface question par question, timer, soumission | Khalil | 8 | Frontend |
| S4-06 | **API Quiz Étudiant** : Soumission, scoring automatique, QuizAttempt | Khalil | 5 | Backend |
| | **🧪 Test de Placement Linguistique (IA)** | | | |
| S4-07 | **Page LanguageTest** : Interface de test, progression, résultats | Khalil | 8 | Frontend |
| S4-08 | **API Placement Test** : Génération IA, évaluation, auto-assignation groupe | Khalil | 8 | Backend |
| | **🤖 Intelligence Artificielle (4 fonctionnalités)** | | | |
| S4-09 | **Chatbot EduBot** : Interface flottante, draggable, streaming SSE | Khalil | 8 | Frontend |
| S4-10 | **API EduBot** : Contexte cours + progression → Groq AI → réponse SSE | Khalil | 8 | Backend |
| S4-11 | **Recommandations IA** : Analyse du profil étudiant → recommandations personnalisées | Khalil | 5 | IA |
| S4-12 | **Sécurité EduBot** : Rate limiting, sanitization, prompt injection detection | Khalil | 2 | Security |

**Total Sprint 4 : 86 SP**

*Tableau 21 : Backlog du Sprint 4*

## 6.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 6.2.1 Diagramme de cas d'utilisation global — Sprint 4

> *Figure 38 : Diagramme de cas d'utilisation global — Sprint 4*

### 6.2.2 Le cas d'utilisation « Créer un quiz » (Formateur)

> *Figure 39 : Diagramme du cas d'utilisation « Créer un quiz »*

| Cas d'utilisation | Créer un quiz d'évaluation |
|-------------------|----------------------------|
| **Acteurs** | Formateur |
| **Pré-condition** | Le formateur est authentifié et dispose d'au moins un cours publié |
| **Post-condition** | Le quiz est créé et prêt à être publié pour les étudiants |
| **Scénario principal** | 1. Le formateur accède à TrainerQuizManagement |
| | 2. Le formateur clique sur « Créer un quiz » |
| | 3. Le formateur remplit le titre, la durée, le groupe et le cours associé |
| | 4. Le formateur ajoute des questions manuellement (QCM avec options) |
| | 5. Le formateur publie le quiz |
| | 6. Le système crée le quiz avec les questions en format JSON |
| **Scénario alternatif** | Le formateur peut uploader un PDF et générer les questions automatiquement via l'IA (Groq / LLaMA 3.3) |

*Tableau 22 : Description textuelle « Créer un quiz »*

### 6.2.3 Le cas d'utilisation « Passer un quiz » (Étudiant)

> *Figure 40 : Diagramme du cas d'utilisation « Passer un quiz »*

| Cas d'utilisation | Passer un quiz |
|-------------------|----------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est inscrit au cours associé et le quiz est publié |
| **Post-condition** | La tentative est enregistrée avec le score et les réponses |
| **Scénario principal** | 1. L'étudiant accède à la page Quiz depuis son dashboard |
| | 2. Le système affiche les quiz disponibles (par groupe et cours) |
| | 3. L'étudiant sélectionne un quiz et lance la tentative |
| | 4. Les questions s'affichent une par une avec un timer |
| | 5. L'étudiant sélectionne ses réponses et passe à la question suivante |
| | 6. À la fin, l'étudiant soumet ses réponses |
| | 7. Le système calcule le score et affiche les résultats (score, réponses correctes, feedback) |
| **Scénario alternatif** | Si le temps expire, les réponses données sont soumises automatiquement |

*Tableau 23 : Description textuelle « Passer un quiz »*

### 6.2.4 Le cas d'utilisation « Test de placement linguistique »

> *Figure 41 : Diagramme du cas d'utilisation « Test de placement linguistique »*

| Cas d'utilisation | Passer le test de placement linguistique |
|-------------------|------------------------------------------|
| **Acteurs** | Étudiant (pack langue) |
| **Pré-condition** | L'étudiant a souscrit à un pack langue et n'a pas encore passé le test |
| **Post-condition** | Le niveau linguistique est détecté et l'étudiant est affecté au groupe correspondant |
| **Scénario principal** | 1. L'étudiant accède à la page LanguageTest |
| | 2. Le système envoie un prompt à Groq AI (LLaMA 3.3) pour générer des questions adaptées |
| | 3. L'IA retourne 10 questions à choix multiples couvrant les niveaux A1 à C2 |
| | 4. L'étudiant répond aux questions une par une avec un timer |
| | 5. L'étudiant soumet ses réponses |
| | 6. Le système envoie les réponses à l'IA pour évaluation et détection du niveau |
| | 7. Le résultat est enregistré dans LanguageTestResult |
| | 8. L'étudiant est automatiquement affecté au groupe correspondant à son niveau détecté |
| **Scénario alternatif** | Si le niveau n'existe pas encore en base, le système le crée automatiquement |

*Tableau 24 : Description textuelle « Test de placement »*

### 6.2.5 Le cas d'utilisation « Chatbot IA (EduBot) »

> *Figure 42 : Diagramme du cas d'utilisation « Chatbot IA »*

| Cas d'utilisation | Interagir avec le chatbot IA |
|-------------------|------------------------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est authentifié et consulte un cours |
| **Post-condition** | L'étudiant a reçu une réponse contextuelle de l'IA |
| **Scénario principal** | 1. L'étudiant ouvre le chatbot flottant EduBot |
| | 2. L'étudiant sélectionne le cours pour lequel il a une question |
| | 3. L'étudiant saisit sa question |
| | 4. Le système envoie la question à Groq AI avec le contexte du cours et la progression de l'étudiant |
| | 5. L'IA génère une réponse en streaming (SSE) |
| | 6. La réponse s'affiche progressivement dans l'interface |
| | 7. L'historique de la conversation est sauvegardé en base de données |

*Tableau 25 : Description textuelle « Chatbot IA »*

## 6.3 Diagrammes de séquence

### 6.3.1 Diagramme de séquence « Créer un quiz avec IA »

1. **Formateur** → uploade un fichier PDF dans **TrainerQuizManagement**
2. **Frontend** → POST `/api/quizzes/generate-from-pdf` avec le fichier PDF
3. **Backend** → extrait le texte du PDF avec **pdf-parse**
4. **Backend** → envoie le texte extrait à **Groq AI (LLaMA 3.3)** avec un prompt structuré
5. **Groq AI** → retourne des questions QCM au format JSON
6. **Backend** → retourne les questions générées au **Frontend**
7. **Formateur** → révise, modifie si nécessaire et publie le quiz
8. **Frontend** → POST `/api/quizzes` pour créer le quiz final

> *Figure 43 : Diagramme de séquence « Créer un quiz avec IA »*

### 6.3.2 Diagramme de séquence « Passer un quiz »

1. **Étudiant** → accède à la page Quiz et sélectionne un quiz
2. **Frontend** → GET `/api/quizzes/:id` avec le token JWT
3. **Backend** → vérifie l'inscription de l'étudiant et retourne le quiz (sans les réponses correctes)
4. **Étudiant** → répond aux questions une par une
5. **Frontend** → POST `/api/quizzes/:id/submit` avec les réponses
6. **Backend** → compare les réponses avec les réponses correctes, calcule le score
7. **Backend** → crée une entrée **QuizAttempt** dans PostgreSQL
8. **Backend** → retourne le résultat (score, réponses correctes, feedback)

> *Figure 44 : Diagramme de séquence « Passer un quiz »*

### 6.3.3 Diagramme de séquence « Test de placement IA »

1. **Étudiant** → sélectionne la langue et lance le test de placement
2. **Frontend** → POST `/api/placement-test/generate` avec la langue choisie
3. **Backend** → envoie un prompt à **Groq AI (LLaMA 3.3)** pour générer 10 questions
4. **Groq AI** → retourne les questions QCM (niveaux A1 à C2)
5. **Backend** → envoie les questions au **Frontend**
6. **Étudiant** → répond aux questions une par une (interface interactive avec timer)
7. **Frontend** → POST `/api/placement-test/submit` avec les réponses
8. **Backend** → envoie les réponses à **Groq AI** pour évaluation et détection du niveau
9. **Backend** → enregistre le résultat dans **LanguageTestResult**
10. **Backend** → affecte l'étudiant au groupe correspondant à son niveau détecté

> *Figure 45 : Diagramme de séquence « Test de placement IA »*

### 6.3.4 Diagramme de séquence « Chatbot IA contextuel »

1. **Étudiant** → ouvre le chatbot flottant et sélectionne un cours
2. **Frontend** → POST `/api/ai/chat` avec la question, l'ID du cours et le token JWT
3. **Backend** → charge le contenu du cours (leçons, texte, PDF extrait) comme contexte
4. **Backend** → charge la progression de l'étudiant pour personnaliser la réponse
5. **Backend** → envoie le prompt enrichi à **Groq AI (LLaMA 3.3 70B)**
6. **Groq AI** → génère la réponse en streaming
7. **Backend** → transmet la réponse en **SSE** (Server-Sent Events) au Frontend
8. **Frontend** → affiche la réponse progressivement (effet de frappe)
9. **Backend** → sauvegarde la conversation dans la base de données

> *Figure 46 : Diagramme de séquence « Chatbot IA contextuel »*

## 6.4 Codage et tests

### 6.4.1 Technologies spécifiques au Sprint 4

- **Intelligence artificielle** : Groq SDK avec le modèle LLaMA 3.3-70B-Versatile
- **Extraction PDF** : pdf-parse (extraction du texte pour le contexte IA)
- **Streaming** : Server-Sent Events (SSE) pour le chatbot IA
- **Timer** : Implémentation personnalisée avec hooks React (useEffect + setInterval)

### 6.4.2 Interfaces réalisées

**Gestion des quiz (Formateur)**

Interface CRUD complète avec :
- Liste des quiz créés avec statistiques (nombre de tentatives, score moyen)
- Formulaire de création avec ajout de questions manuelles
- Bouton « Générer depuis un PDF » pour la génération IA
- Statistiques détaillées par quiz (taux de réussite, distribution des scores, questions difficiles)
- Monitoring des étudiants avec suivi de progression et activité

> *Figure 47 : Interface — Gestion des quiz (Formateur)*

**Page Quiz (Étudiant)**

Interface interactive de passage de quiz :
- Affichage question par question avec animation de transition
- Timer visible et décompte
- Barre de progression (question X sur Y)
- Écran de résultats avec score, feedback par question et réponses correctes

> *Figure 48 : Interface — Page quiz (Étudiant)*

**Test de placement linguistique**

Interface dédiée au test de placement :
- Questions générées dynamiquement par l'IA
- Progression visuelle (barre de progression)
- Résultat final avec niveau détecté (A1, A2, B1, B2, C1, C2)
- Score détaillé et affectation automatique au groupe

> *Figure 49 : Interface — Test de placement linguistique*

**Chatbot IA (EduBot)**

Interface de chatbot flottante avec :
- Icône flottante draggable et repositionnable (snap aux coins de l'écran)
- Sélecteur de cours pour le contexte IA
- Affichage en streaming des réponses (effet de frappe progressive)
- Historique des conversations par cours
- Possibilité d'épingler le chatbot pour éviter la fermeture automatique
- Sécurité : rate limiting, sanitization, prompt injection detection

> *Figure 50 : Interface — Chatbot IA (EduBot)*

## Conclusion

Ce quatrième sprint a enrichi la plateforme de dimensions évaluatives et d'intelligence artificielle majeures : quiz avec génération IA depuis PDF, test de placement linguistique, chatbot contextuel EduBot et recommandations personnalisées. L'intégration de Groq AI (LLaMA 3.3) constitue un différenciateur majeur par rapport aux solutions existantes. Le chapitre suivant sera consacré à la messagerie, aux notifications et à la supervision admin.

---

# Chapitre 7 : Sprint 5 — Messagerie, Notifications et Supervision Admin

## Introduction

Le cinquième sprint ajoute les canaux de communication et la supervision administrative. La messagerie instantanée via Socket.IO permet aux formateurs et étudiants de communiquer en temps réel, le système de notifications ciblées informe les utilisateurs des événements importants, et l'administrateur reçoit des outils de supervision des cours et des tests de placement.

> 💡 **Logique fonctionnelle :** Maintenant que les cours, quiz et fonctionnalités IA sont en place, la communication entre acteurs devient essentielle. L'admin supervise l'ensemble des contenus publiés.

## 7.1 Backlog du Sprint 5

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
| | **💬 Messagerie Temps Réel** | | | |
| S5-01 | **Serveur Socket.IO** : Initialisation, authentification JWT, rooms | Khalil | 5 | Backend |
| S5-02 | **SocketContext** : Provider React, hooks de connexion | Khalil | 3 | Frontend |
| S5-03 | **Page Messages** : Interface master-detail, conversations, messages vocaux | Khalil | 8 | Frontend |
| S5-04 | **API Messagerie** : CRUD conversations et messages, upload fichiers audio | Khalil | 8 | Backend |
| | **🔔 Notifications** | | | |
| S5-05 | **Notifications Admin** : Création de notifications ciblées (ALL, STUDENTS, TRAINERS, GROUP, PACK) | Khalil | 5 | Frontend |
| S5-06 | **Centre de notifications** : Côté utilisateur (marquer lu, masquer, compteur) | Khalil | 5 | Frontend |
| S5-07 | **API Notifications** : CRUD + émission Socket.IO temps réel | Khalil | 5 | Backend |
| | **🔍 Supervision Admin** | | | |
| S5-08 | **Gestion des cours (Admin)** : Supervision de tous les cours publiés | Khalil | 3 | Frontend |

**Total Sprint 5 : 42 SP**

*Tableau 26 : Backlog du Sprint 5*

## 7.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 7.2.1 Diagramme de cas d'utilisation global — Sprint 5

> *Figure 51 : Diagramme de cas d'utilisation global — Sprint 5*

### 7.2.2 Le cas d'utilisation « Messagerie en temps réel »

> *Figure 52 : Diagramme du cas d'utilisation « Messagerie en temps réel »*

| Cas d'utilisation | Envoyer un message en temps réel |
|-------------------|----------------------------------|
| **Acteurs** | Étudiant, Formateur |
| **Pré-condition** | L'utilisateur est authentifié et membre d'un groupe |
| **Post-condition** | Le message est envoyé et reçu instantanément par le destinataire |
| **Scénario principal** | 1. L'utilisateur accède à la page Messages |
| | 2. Le système affiche les conversations existantes |
| | 3. L'utilisateur sélectionne une conversation ou en crée une nouvelle |
| | 4. Le système charge l'historique des messages |
| | 5. L'utilisateur saisit et envoie un message (texte, image ou fichier audio) |
| | 6. Le message est transmis via Socket.IO au destinataire connecté |
| | 7. Le message est persisté dans la base de données |
| **Scénario alternatif** | Le destinataire déconnecté verra le message à sa prochaine connexion |

*Tableau 27 : Description textuelle « Envoyer un message »*

### 7.2.3 Le cas d'utilisation « Notifications ciblées »

> *Figure 53 : Diagramme du cas d'utilisation « Notifications ciblées »*

| Cas d'utilisation | Envoyer des notifications ciblées |
|-------------------|-----------------------------------|
| **Acteurs** | Administrateur |
| **Pré-condition** | L'administrateur est authentifié |
| **Post-condition** | Les notifications sont envoyées aux utilisateurs ciblés |
| **Scénario principal** | 1. L'admin accède au système de notifications |
| | 2. L'admin crée une notification avec titre, contenu et cible (ALL, STUDENTS, TRAINERS, GROUP, PACK) |
| | 3. Le système identifie les utilisateurs ciblés |
| | 4. Le système émet la notification via Socket.IO |
| | 5. Les utilisateurs connectés reçoivent la notification en temps réel |
| | 6. Les utilisateurs déconnectés voient la notification à leur prochaine connexion |

*Tableau 28 : Description textuelle « Notifications ciblées »*

## 7.3 Diagrammes de séquence

### 7.3.1 Diagramme de séquence « Chat en temps réel »

1. **Utilisateur** → se connecte au **serveur Socket.IO** via WebSocket (avec token JWT)
2. **Backend** → authentifie le token JWT et associe le socket à l'utilisateur
3. **Utilisateur** → rejoint ses rooms personnelles et de groupe (`joinRoom`)
4. **Utilisateur** → saisit un message et l'envoie via `socket.emit('sendMessage', data)`
5. **Backend** → persiste le message dans **PostgreSQL** (table Message)
6. **Backend** → diffuse le message au destinataire via `io.to(roomId).emit('newMessage')`
7. Le **destinataire connecté** reçoit le message en temps réel
8. Les membres déconnectés voient le message à leur prochaine connexion

> *Figure 54 : Diagramme de séquence « Chat en temps réel »*

### 7.3.2 Diagramme de séquence « Notifications ciblées »

1. **Admin** → accède au système de notifications depuis le Dashboard Admin
2. **Admin** → crée une notification avec titre, contenu et cible (ALL, STUDENTS, TRAINERS, GROUP, PACK)
3. **Frontend** → POST `/api/notifications` avec les paramètres de ciblage
4. **Backend** → crée la notification dans **PostgreSQL**
5. **Backend** → identifie les utilisateurs ciblés selon le type de ciblage
6. **Backend** → émet la notification via **Socket.IO** aux utilisateurs connectés
7. **Utilisateurs connectés** → reçoivent la notification en temps réel (toast + badge compteur)
8. **Utilisateurs déconnectés** → voient la notification à leur prochaine connexion

> *Figure 55 : Diagramme de séquence « Notifications ciblées »*

## 7.4 Codage et tests

### 7.4.1 Technologies spécifiques au Sprint 5

- **WebSocket** : Socket.IO (serveur et client, communication bidirectionnelle)
- **Notifications temps réel** : Socket.IO (émission ciblée par room)
- **Upload audio** : Multer (messages vocaux en WebM/Ogg/M4A)

### 7.4.2 Interfaces réalisées

**Messagerie en temps réel**

Interface de chat complète avec :
- Liste des conversations dans la barre latérale avec indicateurs de messages non lus
- Zone de messages avec scroll automatique et indicateur de présence en ligne
- Support des messages texte, images et fichiers audio (messages vocaux)
- Indicateur de saisie en cours (typing indicator)
- Design responsive (mode master-detail sur desktop, navigation sur mobile)

> *Figure 56 : Interface — Messagerie*

**Système de notifications**

Interface de gestion des notifications :
- Création de notifications ciblées (ALL, STUDENTS, TRAINERS, GROUP, PACK)
- Historique des notifications envoyées avec statistiques de lecture
- Centre de notifications côté utilisateur : marquer lu, masquer, restaurer
- Compteur de notifications non lues dans la sidebar et le header

> *Figure 57 : Interface — Système de notifications*

**Supervision des cours (Admin)**

Interface de supervision admin :
- Tableau de tous les cours publiés avec filtres
- Détails des cours (formateur, groupe, nombre de leçons, taux de complétion)

> *Figure 58 : Interface — Supervision des cours (Admin)*

## Conclusion

Ce cinquième sprint a ajouté les canaux de communication essentiels : messagerie instantanée via Socket.IO et notifications ciblées en temps réel. L'administrateur dispose désormais d'outils de supervision pour les cours et tests. Le chapitre suivant sera consacré au module Business Intelligence, au système de gamification et à la préparation de la soutenance.

---

# Chapitre 8 : Sprint 6 — Business Intelligence, Gamification et Soutenance

## Introduction

Ce dernier chapitre couvre le sprint de clôture et la présentation de l'environnement technique. Le sprint final intègre le module Business Intelligence pour l'analyse des données, le système de gamification (XP, niveaux, badges, classement), le centre d'aide, et procède au polissage, à la correction des bugs, aux optimisations et à la préparation de la soutenance. La seconde partie du chapitre décrit l'environnement matériel et logiciel ainsi que les technologies utilisées dans l'ensemble du projet.

> 💡 **Logique fonctionnelle :** Ce sprint final regroupe les modules de pilotage (BI), de motivation (gamification) et de finalisation. Le BI donne à l'admin une vision analytique de la plateforme, la gamification motive les étudiants, et le polissage prépare la plateforme pour la soutenance.

## 8.1 Backlog du Sprint 6

| ID | Tâche | Assigné | SP | Label |
|----|-------|---------|-----|-------|
| | **📊 Business Intelligence (Admin)** | | | |
| S6-01 | **Dashboard BI** : KPIs avancés (revenus, inscriptions, taux de réussite) | Khalil | 8 | Frontend |
| S6-02 | **Performances formateurs** : Classement, nb cours, nb étudiants, taux réussite | Khalil | 5 | Frontend |
| S6-03 | **Analyse financière** : Revenus par pack/période, méthodes de paiement | Khalil | 5 | Frontend |
| S6-04 | **Métriques étudiants** : Progression, taux de vérification, répartition | Khalil | 5 | Frontend |
| S6-05 | **API BI Analytics** : Endpoints agrégés (groupBy, aggregate, count) | Khalil | 8 | Backend |
| | **🏆 Gamification** | | | |
| S6-06 | **Backend Gamification** : gamificationService, modèles Prisma, API | Khalil | 13 | Backend |
| S6-07 | **LeaderboardWidget & Page Classement** : Ranking, filtres, avatars | Khalil | 8 | Frontend |
| S6-08 | **Attribution automatique d'XP** : Leçon, cours, quiz, série | Khalil | 5 | Backend |
| S6-09 | **Notifications gamification** : Socket.IO events (badge unlocked, level up) | Khalil | 3 | Real-time |
| | **❓ Centre d'aide** | | | |
| S6-10 | **SupportSection** : FAQ interactive, contacts | Khalil | 5 | Frontend |
| S6-11 | **SupportHelper** : Icône flottante (pages publiques) | Khalil | 3 | Frontend |
| | **🧹 Polissage & Soutenance** | | | |
| S6-12 | **ThemeContext** : Dark/light mode | Khalil | 5 | Frontend |
| S6-13 | **Responsive design** : Mobile/tablette/desktop | Khalil | 8 | Frontend |
| S6-14 | **Optimisation performance** : memo(), useCallback, lazy loading | Khalil | 5 | Frontend |
| S6-15 | **Corrections de bugs** : Normalisation catégories, auth, reload | Khalil | 5 | Fullstack |
| S6-16 | **Sécurité** : Validation inputs, CORS, rate limiting, sanitization | Khalil | 5 | Backend |
| S6-17 | **Seed de données & Tests** : Données de démonstration, tests E2E | Khalil | 5 | Fullstack |
| S6-18 | **Rapport & Soutenance** : Rédaction, présentation, nettoyage de code | Khalil | 8 | Documentation |

**Total Sprint 6 : 109 SP**

*Tableau 29 : Backlog du Sprint 6*

## 8.2 Spécifications fonctionnelles et diagrammes de cas d'utilisation

### 8.2.1 Le cas d'utilisation « Business Intelligence »

> *Figure 59 : Diagramme du cas d'utilisation « Business Intelligence »*

| Cas d'utilisation | Consulter le tableau de bord Business Intelligence |
|-------------------|-----------------------------------------------------|
| **Acteurs** | Administrateur |
| **Pré-condition** | L'administrateur est authentifié |
| **Post-condition** | Les KPIs et graphiques analytiques sont affichés |
| **Scénario principal** | 1. L'admin accède à la section Business Intelligence |
| | 2. Le système affiche les KPIs globaux (revenus, inscriptions, taux de réussite) |
| | 3. L'admin consulte les graphiques interactifs (Recharts) : tendances temporelles, répartition par pack |
| | 4. L'admin consulte les performances des formateurs (classement, nombre de cours, taux de réussite) |
| | 5. L'admin consulte l'analyse financière (revenus par période, méthodes de paiement) |
| | 6. L'admin consulte les métriques étudiants (taux d'inscription, progression moyenne, abandons) |

*Tableau 30 : Description textuelle « Business Intelligence »*

### 8.2.2 Le cas d'utilisation « Consulter la gamification »

> *Figure 60 : Diagramme du cas d'utilisation « Gamification »*

| Cas d'utilisation | Consulter son profil de gamification et le classement |
|-------------------|-------------------------------------------------------|
| **Acteurs** | Étudiant |
| **Pré-condition** | L'étudiant est authentifié et possède une souscription active |
| **Post-condition** | Le profil de gamification est affiché avec XP, niveau, badges et classement |
| **Scénario principal** | 1. L'étudiant accède à son tableau de bord |
| | 2. Le widget LeaderboardWidget affiche son rang, ses XP et son niveau |
| | 3. L'étudiant clique pour accéder à la page Classement complète |
| | 4. Le système affiche : XP total, niveau actuel, série d'activité, badges débloqués |
| | 5. Le classement est affiché avec avatars, niveaux et XP de tous les étudiants |
| | 6. L'étudiant peut filtrer le classement (global ou par groupe) |
| **Scénario alternatif** | Si l'étudiant n'a pas encore de profil gamification, le système en crée un automatiquement (0 XP) |

*Tableau 31 : Description textuelle « Consulter la gamification »*

### 8.2.3 Le cas d'utilisation « Centre d'aide »

| Cas d'utilisation | Accéder au centre d'aide et à la FAQ |
|-------------------|---------------------------------------|
| **Acteurs** | Étudiant, Formateur, Visiteur |
| **Pré-condition** | Aucune (accessible à tous) |
| **Post-condition** | L'utilisateur obtient les réponses à ses questions ou les coordonnées de contact |
| **Scénario principal** | 1. L'utilisateur accède au centre d'aide (via le menu profil ou l'icône flottante) |
| | 2. Le système affiche la FAQ interactive organisée par catégories |
| | 3. L'utilisateur peut rechercher dans les questions fréquentes |
| | 4. L'utilisateur peut consulter les coordonnées de contact (téléphone, email, adresse) |
| **Scénario alternatif** | L'utilisateur non authentifié accède via l'icône flottante SupportHelper sur les pages publiques |

*Tableau 32 : Description textuelle « Centre d'aide »*

### 8.2.4 Diagramme de séquence « Attribution d'XP et badges »

> *Figure 61 : Diagramme de séquence « Attribution d'XP et badges »*

1. **Étudiant** → complète une leçon, un cours ou un quiz via le **Frontend**
2. **Frontend** → POST `/api/lessons/:id/complete` (ou `/api/quizzes/:id/submit`)
3. **Backend** → met à jour la progression dans **PostgreSQL**
4. **Backend** → appelle `gamificationService.awardXP(userId, action)`
5. **gamificationService** → incrémente `totalXp`, met à jour `currentStreak` et `lastActiveDate`
6. **gamificationService** → vérifie les seuils de badges (`ACHIEVEMENT_DEFS`)
7. Si un badge est débloqué → crée un `UserAchievement` et émet un événement **Socket.IO** (`achievement:unlocked`)
8. Si le niveau change → émet un événement **Socket.IO** (`level:up`)
9. **Frontend** → affiche une notification animée (toast) avec le badge ou le nouveau niveau
10. Le **classement** est recalculé automatiquement par `totalXp` DESC

## 8.3 Codage et tests

### 8.3.1 Business Intelligence

Module analytique complet avec :
- KPIs avancés : revenus totaux, taux d'inscription, taux de réussite, progression moyenne
- Graphiques interactifs Recharts : courbes de tendances, diagrammes en barres, camemberts
- Performance formateurs : classement, nombre de cours, étudiants, taux de réussite moyen
- Analyse financière : revenus par pack et par période, distribution des méthodes de paiement
- Métriques étudiants : taux de vérification, répartition par niveau, taux d'abandon

> *Figure 62 : Interface — Business Intelligence*

### 8.3.2 Système de gamification

Système de motivation complet avec :
- **6 niveaux** progressifs : Débutant (🌱, 0 XP) → Apprenti (📘, 100 XP) → Explorateur (🧭, 500 XP) → Savant (🎓, 1500 XP) → Expert (💎, 5000 XP) → Maître (👑, 10000 XP)
- **16 badges** répartis en 5 catégories : Leçons, Cours, Quiz, Séries d'activité, Jalons XP
- **Attribution automatique d'XP** : +10 par leçon complétée, +50 par cours terminé, +25 par quiz réussi, +5 par jour de série d'activité
- **Widget LeaderboardWidget** dans le dashboard étudiant avec classement temps réel
- **Page Classement** complète avec filtres (global/groupe), recherche, avatars et animations
- **Notifications temps réel** via Socket.IO lors du déverrouillage d'un badge ou d'un changement de niveau

> *Figure 63 : Interface — Gamification et classement*

### 8.3.3 Centre d'aide

Interface d'assistance avec :
- FAQ interactive organisée par catégories (Inscription, Cours, Paiement, Technique)
- Recherche instantanée dans les questions fréquentes
- Coordonnées de contact : téléphone, email, adresse physique
- Icône d'aide flottante (SupportHelper) sur les pages publiques
- Accès depuis le menu profil dans le dashboard

> *Figure 64 : Interface — Centre d'aide et FAQ*

## 8.4 Environnement de développement

### 8.4.1 Environnement matériel

| Ordinateur | Propriétaire | Processeur | RAM | Stockage | OS |
|------------|-------------|------------|-----|----------|-----|
| HP Pavilion | Ahmed Khalil LOUKIL | Intel Core i7 | 16 GO | 512 GO SSD | Windows 11 |
| Lenovo | Mohamed Aziz MASRI | Intel Core i5 | 8 GO | 1 TO HDD | Windows 11 |

*Tableau 33 : Description des machines de développement*

### 8.4.2 Environnement logiciel

| Outil | Utilisation |
|-------|-------------|
| **Visual Studio Code** | Éditeur de code principal (extensions : ESLint, Prettier, Prisma, TypeScript) |
| **Git / GitHub** | Gestion de versions et collaboration |
| **Postman** | Tests des API REST |
| **Prisma Studio** | Administration et visualisation de la base de données |
| **StarUML** | Modélisation UML (cas d'utilisation, séquence, classe) |
| **Google Docs** | Rédaction collaborative du rapport |
| **Discord / Google Meet** | Communication d'équipe |
| **Trello** | Gestion de projet Agile/SCRUM |

*Tableau 34 : Environnement logiciel*

> *Figure 65 : Schéma de la base de données (Prisma)*

## 8.5 Technologies et outils utilisés

### 8.5.1 Technologies Frontend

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
| **Recharts** | 2.x | Bibliothèque de graphiques React pour le module Business Intelligence |
| **Lucide React** | 0.x | Bibliothèque d'icônes SVG légères et personnalisables |
| **@dnd-kit** | 6.x | Bibliothèque de drag-and-drop accessible pour React |
| **@jitsi/react-sdk** | 1.x | SDK React pour l'intégration de Jitsi Meet |

*Tableau 35 : Technologies Frontend*

### 8.5.2 Technologies Backend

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
| **Stripe** | 17.x | SDK de paiement en ligne sécurisé |
| **Helmet** | 8.x | Middleware de sécurité pour les en-têtes HTTP |
| **Morgan** | 1.x | Middleware de journalisation des requêtes HTTP |
| **CORS** | 2.x | Middleware de gestion des requêtes cross-origin |

*Tableau 36 : Technologies Backend*

### 8.5.3 Intelligence Artificielle

| Technologie | Description |
|------------|-------------|
| **Groq SDK** | Client pour accéder aux modèles d'IA Groq (inférence ultra-rapide, < 500ms de latence) |
| **LLaMA 3.3-70B-Versatile** | Modèle de langage utilisé pour la génération des tests de placement, la génération de quiz, le chatbot pédagogique et les recommandations personnalisées |
| **pdf-parse** | Extraction de texte des fichiers PDF pour le contexte IA (quiz et chatbot) |

*Tableau 37 : Technologies Intelligence Artificielle*

### 8.5.4 Statistiques du projet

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
| **Fonctionnalités IA** | 5 (Chatbot, Quiz IA, Test placement IA, Recommandations, Extraction PDF) |
| **Dépendances Frontend** | 17 packages |
| **Dépendances Backend** | 16 packages |

*Tableau 38 : Statistiques du projet*

## Conclusion

Ce dernier chapitre a abouti à la version complète et finalisée de la plateforme EDU PLUS Academy. Le système de gamification ajoute une dimension motivationnelle qui distingue la plateforme des solutions existantes. L'environnement technique moderne, basé sur des technologies de pointe (React 19, TypeScript, Prisma 7, Groq AI), garantit une application performante, maintenable et évolutive.

---

# Conclusion générale

Dans le cadre de notre projet de fin d'études réalisé au sein de **Smart Tech Mahdia**, nous avons conçu et développé **EDU PLUS Academy**, une plateforme web e-learning complète destinée au marché éducatif tunisien.

Ce rapport a détaillé l'ensemble des étapes de la réalisation de ce projet, en suivant la méthodologie **SCRUM** avec une organisation par fonctionnalité :

- **Le premier chapitre** a posé le cadre général du projet, identifié la problématique du marché éducatif tunisien et justifié la pertinence de notre solution face aux limites des plateformes existantes.

- **Le deuxième chapitre** (Sprint 0) a permis de définir les besoins fonctionnels et non fonctionnels, concevoir l'architecture technique trois-tiers et planifier le découpage en sprints avec un backlog total de **529 Story Points** répartis sur 6 sprints.

- **Le troisième chapitre** (Sprint 1) a livré l'espace visiteur et l'authentification : landing page, système d'inscription multi-étapes avec vérification par email, authentification sécurisée par JWT, et gestion de packs d'apprentissage adaptés aux cycles tunisiens.

- **Le quatrième chapitre** (Sprint 2) a construit l'espace administrateur de base et le flux d'inscription/paiement : dashboard admin avec AdminOverview, gestion CRUD des utilisateurs, ClassManagement avec vue hiérarchique, et système de paiement double (Stripe et RIB avec approbation admin).

- **Le cinquième chapitre** (Sprint 3) a livré le cœur pédagogique : dashboards formateur et étudiant, système complet de création de cours multimédia (vidéo, PDF, audio, texte riche) avec drag-and-drop, consultation de cours avec suivi de progression, et sessions live via Jitsi Meet.

- **Le sixième chapitre** (Sprint 4) a enrichi la plateforme de dimensions évaluatives et d'intelligence artificielle : quiz avec génération IA depuis PDF (Groq / LLaMA 3.3), test de placement linguistique IA, chatbot pédagogique contextuel EduBot avec streaming SSE, et recommandations personnalisées.

- **Le septième chapitre** (Sprint 5) a ajouté les canaux de communication : messagerie en temps réel via Socket.IO avec messages vocaux, notifications ciblées (ALL, STUDENTS, TRAINERS, GROUP, PACK), et supervision admin des cours et tests.

- **Le huitième chapitre** (Sprint 6) a finalisé la plateforme avec un module Business Intelligence (KPIs, graphiques Recharts), un système de gamification motivant (XP, 6 niveaux, 16 badges, classement), un centre d'aide avec FAQ interactive, et a présenté l'environnement technique totalisant plus de **32 800 lignes de code** réparties sur **28 modèles de données**, **36 pages** et **33 composants React**.

Ce stage a été pour nous une expérience extrêmement enrichissante, tant sur le plan technique que professionnel. Il nous a permis de :

- **Maîtriser** le développement full-stack avec des technologies de pointe (React 19, TypeScript, Prisma 7)
- **Intégrer** l'intelligence artificielle dans une application web de production (5 fonctionnalités IA)
- **Pratiquer** la méthodologie Agile SCRUM dans un contexte professionnel réel
- **Implémenter** la communication en temps réel avec WebSocket (Socket.IO)
- **Renforcer** notre capacité à travailler en binôme et à gérer un projet complexe de bout en bout

### Perspectives

Comme perspectives d'amélioration et d'évolution, nous proposons :

1. **Application mobile** : Développer une version mobile native (React Native) pour un accès encore plus flexible à la plateforme
2. **Analyse IA avancée** : Exploiter les données de gamification pour générer des parcours d'apprentissage adaptatifs
3. **Multi-tenant** : Adapter la plateforme pour servir plusieurs établissements éducatifs de manière indépendante
4. **Forum de discussion** : Ajouter un espace d'échange communautaire entre étudiants d'un même groupe
5. **Gamification avancée** : Étendre le système avec des défis hebdomadaires, des récompenses saisonnières et des compétitions inter-groupes
6. **Certificats numériques** : Délivrer des attestations de complétion vérifiables pour les cours terminés
7. **Internationalisation** : Supporter l'arabe et d'autres langues dans l'interface utilisateur

---

# Bibliographie / Webographie

[1] Documentation officielle de React — https://react.dev/ [Consulté en 2025]

[2] Documentation officielle de TypeScript — https://www.typescriptlang.org/docs/ [Consulté en 2025]

[3] Documentation officielle de Vite — https://vite.dev/guide/ [Consulté en 2025]

[4] Documentation officielle de Tailwind CSS — https://tailwindcss.com/docs [Consulté en 2025]

[5] Documentation officielle de Prisma ORM — https://www.prisma.io/docs [Consulté en 2025]

[6] Documentation officielle d'Express.js — https://expressjs.com/ [Consulté en 2025]

[7] Documentation officielle de Socket.IO — https://socket.io/docs/ [Consulté en 2025]

[8] Documentation officielle de PostgreSQL — https://www.postgresql.org/docs/ [Consulté en 2025]

[9] Documentation de Groq AI — https://console.groq.com/docs [Consulté en 2025]

[10] Documentation de Jitsi Meet — https://jitsi.github.io/handbook/ [Consulté en 2025]

[11] Documentation officielle de Stripe — https://docs.stripe.com/ [Consulté en 2025]

[12] Documentation de Framer Motion — https://motion.dev/ [Consulté en 2025]

[13] Documentation officielle de Node.js — https://nodejs.org/docs/ [Consulté en 2025]

[14] Documentation de JSON Web Tokens — https://jwt.io/introduction [Consulté en 2025]

[15] Documentation de Recharts — https://recharts.org/en-US/api [Consulté en 2025]

[16] Documentation de Multer — https://github.com/expressjs/multer [Consulté en 2025]

[17] Documentation de Nodemailer — https://nodemailer.com/ [Consulté en 2025]

[18] Documentation de Lucide Icons — https://lucide.dev/guide/ [Consulté en 2025]

[19] K. Schwaber et J. Sutherland, « The Scrum Guide », Scrum.org, 2020. https://scrumguides.org/ [Consulté en 2025]

[20] « UML 2.5.1 Specification », Object Management Group (OMG), 2017. https://www.omg.org/spec/UML/ [Consulté en 2025]

[21] Meta AI, « LLaMA: Open and Efficient Foundation Language Models », 2023. https://ai.meta.com/llama/ [Consulté en 2025]

[22] Neon, « Serverless Postgres — Neon Documentation », 2024. https://neon.tech/docs [Consulté en 2025]
