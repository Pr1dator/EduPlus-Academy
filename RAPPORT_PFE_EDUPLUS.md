Logo République Tunisienne Logo ISIMA
République Tunisienne
Ministère de l’Enseignement Supérieur et de la Recherche Scientifique
Université de Monastir
Institut Supérieur d’Informatique de Mahdia (ISIMA)
MÉMOIRE DE FIN D’ÉTUDES
Présenté à l’Institut Supérieur d’Informatique de Mahdia
En vue de l’obtention de :
• Licence en Informatique — Spécialité Génie Logiciel
(Ahmed Khalil LOUKIL)
• Licence en Informatique de Gestion — Spécialité Business Intelligence
(Mohamed Aziz MASRI)
DÉVELOPPEMENT D’UNE
PLATEFORME WEB
E-LEARNING : EDU PLUS ACADEMY
Réalisé par : Ahmed Khalil LOUKIL & Mohamed Aziz MASRI
Encadrant académique : M./Mme (ISIMA)
Encadrant entreprise : M./Mme (Smart Tech Mahdia)
Soutenu le :
Devant la commission d’examen :
Rôle Nom
Président(e) M./Mme
Examinateur/Examinatrice M./Mme
Encadrant(e) ISIMA M./Mme
Encadrant(e) Smart Tech Mahdia M./Mme
Année universitaire 2024 / 2025
2
Remerciements
En premier lieu, nous remercions Dieu, le Tout Puissant, de nous avoir accordé la
force, la patience et le courage nécessaires pour mener à bien ce projet de fin d’études.
Nous exprimons notre sincère gratitude et nos remerciements les plus profonds à
notre encadrant académique à l’ISIMA, pour ses conseils précieux, son suivi rigoureux
et sa disponibilité tout au long de la réalisation de ce projet.
Nous tenons également à remercier chaleureusement notre encadrant au sein de l’entreprise Smart Tech Mahdia, pour son accompagnement professionnel, ses orientations
techniques pertinentes et la confiance qu’il nous a accordée.
Nos remerciements s’adressent aussi aux membres du jury pour avoir accepté
d’évaluer notre travail et pour le temps qu’ils ont consacré à la lecture attentive de ce
mémoire.
Nous remercions l’ensemble du corps enseignant de l’ISIMA qui, par leurs compétences et leur dévouement, nous ont permis d’acquérir les connaissances fondamentales
nécessaires à notre formation.
Enfin, nos sincères remerciements vont à toute l’équipe de Smart Tech Mahdia
pour leur accueil, leur soutien continu et l’environnement de travail stimulant qu’ils
nous ont offert.
Ahmed Khalil & Mohamed Aziz
I
Dédicaces
Ahmed Khalil LOUKIL
Je dédie ce travail :
À mes chers parents, pour leur amour inconditionnel, leurs sacrifices et leur soutien
indéfectible tout au long de mon parcours académique. Aucun mot ne saurait exprimer
ma gratitude envers vous.
À mes frères et sœurs, pour leur encouragement et leur présence à mes côtés dans
les moments les plus difficiles.
À toute ma famille, mes grands-parents, mes oncles et tantes, pour leurs prières et
leur bienveillance.
À mes amis et collègues, pour les moments partagés et le soutien moral.
À mon binôme Mohamed Aziz, pour cette belle collaboration et cette aventure
enrichissante.
Ahmed Khalil
Mohamed Aziz MASRI
Je dédie ce travail :
À mes chers parents, qui ont toujours cru en moi et m’ont soutenu à chaque étape
de ma vie. Votre amour et vos sacrifices sont la source de ma réussite.
À mes frères et sœurs, pour leur amour et leur soutien constant.
À toute ma famille, pour leurs encouragements et leurs prières.
À mes amis, qui ont rendu ces années d’études inoubliables.
À mon binôme Ahmed Khalil, pour son engagement, sa rigueur et cette collaboration fructueuse.
Mohamed Aziz
II
Résumé
Ce mémoire présente la conception et le développement d’EDU PLUS Academy,
une plateforme web e-learning complète destinée au marché éducatif tunisien, réalisée
au sein de l’entreprise Smart Tech Mahdia.
La plateforme répond aux insuffisances des solutions existantes en proposant un
écosystème éducatif intégré articulé autour de trois espaces dédiés (étudiant, formateur,
administrateur) et s’appuyant sur une architecture trois-tiers moderne basée sur React
19, TypeScript, Node.js/Express, Prisma 7 et PostgreSQL.
Parmi les fonctionnalités phares, on distingue : un test de placement linguistique
généré par intelligence artificielle (Groq AI / LLaMA 3.3), un chatbot pédagogique
contextuel (EduBot) avec streaming SSE, un système de quiz enrichi par génération
automatique depuis PDF, une messagerie temps réel (Socket.IO), des sessions live
intégrées (Jitsi Meet), un système de gamification complet (XP, 6 niveaux, 16 badges)
ainsi qu’un module Business Intelligence avec indicateurs de performance.
Le projet a été conduit selon la méthodologie SCRUM en 6 sprints, totalisant plus
de 32 800 lignes de code, 36 pages, 33 composants React et 28 modèles de données.
Mots-clés : E-learning, React, TypeScript, Node.js, Prisma, PostgreSQL, Intelligence Artificielle, Groq, Socket.IO, Jitsi Meet, SCRUM, Gamification, Business Intelligence.
III
Table des matières
Remerciements I
Dédicaces II
Résumé III
Table des figures IX
Liste des tableaux XI
Liste des abréviations XII
Introduction générale 1
1 Cadre général du projet 2
1.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 2
1.2 1.1 Présentation de l’entreprise d’accueil . . . . . . . . . . . . . . . . . 2
1.3 1.2 Présentation du projet . . . . . . . . . . . . . . . . . . . . . . . . . 3
1.3.1 1.2.1 Cadre du projet . . . . . . . . . . . . . . . . . . . . . . . . 3
1.3.2 1.2.2 Objectifs du projet . . . . . . . . . . . . . . . . . . . . . . 3
1.4 1.3 Problématique . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 4
1.5 1.4 Étude de l’existant . . . . . . . . . . . . . . . . . . . . . . . . . . . 4
1.5.1 1.4.1 Solutions internationales . . . . . . . . . . . . . . . . . . . 5
1.5.2 1.4.2 Solutions locales tunisiennes . . . . . . . . . . . . . . . . . 5
1.5.3 1.4.3 Synthèse comparative . . . . . . . . . . . . . . . . . . . . . 6
1.6 1.5 Solution proposée . . . . . . . . . . . . . . . . . . . . . . . . . . . . 6
1.7 1.6 Méthodologie de travail . . . . . . . . . . . . . . . . . . . . . . . . . 7
1.7.1 1.6.1 Méthodes Agiles . . . . . . . . . . . . . . . . . . . . . . . . 7
1.7.2 1.6.2 Pourquoi SCRUM ? . . . . . . . . . . . . . . . . . . . . . . 7
1.7.3 1.6.3 Les rôles SCRUM dans notre projet . . . . . . . . . . . . . 8
1.7.4 1.6.4 Langage de modélisation : UML . . . . . . . . . . . . . . . 8
1.8 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 8
2 Sprint 0 — Analyse et spécification des besoins 10
2.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 10
2.2 2.1 Identification des acteurs . . . . . . . . . . . . . . . . . . . . . . . . 10
2.3 2.2 Spécification des besoins fonctionnels . . . . . . . . . . . . . . . . . 10
2.3.1 2.2.1 Besoins fonctionnels de l’étudiant . . . . . . . . . . . . . . 10
2.3.2 2.2.2 Besoins fonctionnels du formateur . . . . . . . . . . . . . . 11
IV
2.3.3 2.2.3 Besoins fonctionnels de l’administrateur . . . . . . . . . . 12
2.4 2.3 Besoins non fonctionnels . . . . . . . . . . . . . . . . . . . . . . . . 13
2.5 2.4 Architecture technique . . . . . . . . . . . . . . . . . . . . . . . . . 13
2.5.1 2.4.1 Architecture trois-tiers . . . . . . . . . . . . . . . . . . . . 13
2.5.2 2.4.2 Architecture technique détaillée . . . . . . . . . . . . . . . 14
2.6 2.5 Modèle de données . . . . . . . . . . . . . . . . . . . . . . . . . . . 15
2.7 2.6 Backlog du produit . . . . . . . . . . . . . . . . . . . . . . . . . . . 17
2.8 2.7 Planning et découpage en sprints . . . . . . . . . . . . . . . . . . . 17
2.9 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 18
3 Sprint 1 — Espace Visiteur et Authentification 19
3.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 19
3.2 3.1 Backlog du Sprint 1 . . . . . . . . . . . . . . . . . . . . . . . . . . . 19
3.3 3.2 Spécifications fonctionnelles et diagrammes de cas d’utilisation . . . 20
3.3.1 3.2.1 Diagramme de cas d’utilisation global — Sprint 1 . . . . . 20
3.3.2 3.2.2 Le cas d’utilisation « S’inscrire » . . . . . . . . . . . . . . 21
3.3.3 3.2.3 Le cas d’utilisation « S’authentifier » . . . . . . . . . . . . 22
3.4 3.3 Diagrammes de séquence . . . . . . . . . . . . . . . . . . . . . . . . 22
3.4.1 3.3.1 Diagramme de séquence « S’inscrire » . . . . . . . . . . . . 23
3.4.2 3.3.2 Diagramme de séquence « S’authentifier » . . . . . . . . . 23
3.5 3.4 Codage et tests . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 24
3.5.1 3.4.1 Technologies spécifiques au Sprint 1 . . . . . . . . . . . . . 24
3.5.2 3.4.2 Interfaces réalisées . . . . . . . . . . . . . . . . . . . . . . 24
3.6 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 25
4 Sprint 2 — Espace Administrateur et Inscriptions 27
4.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 27
4.2 4.1 Backlog du Sprint 2 . . . . . . . . . . . . . . . . . . . . . . . . . . . 27
4.3 4.2 Spécifications fonctionnelles et diagrammes de cas d’utilisation . . . 28
4.3.1 4.2.1 Diagramme de cas d’utilisation global — Sprint 2 . . . . . 29
4.3.2 4.2.2 Le cas d’utilisation « Gérer les utilisateurs » (Admin) . . . 29
4.3.3 4.2.3 Le cas d’utilisation « Gérer les classes » (Admin) . . . . . 30
4.3.4 4.2.4 Le cas d’utilisation « S’inscrire et payer » (Étudiant) . . . 31
4.4 4.3 Diagrammes de séquence . . . . . . . . . . . . . . . . . . . . . . . . 32
4.4.1 4.3.1 Diagramme de séquence « Gestion des classes (Admin) » . 32
4.4.2 4.3.2 Diagramme de séquence « Paiement Stripe » . . . . . . . . 33
4.5 4.4 Codage et tests . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 34
4.5.1 4.4.1 Technologies spécifiques au Sprint 2 . . . . . . . . . . . . . 34
4.5.2 4.4.2 Interfaces réalisées . . . . . . . . . . . . . . . . . . . . . . 34
4.6 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 36
V
5 Sprint 3 — Espace Formateur et Étudiant 37
5.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 37
5.2 5.1 Backlog du Sprint 3 . . . . . . . . . . . . . . . . . . . . . . . . . . . 37
5.3 5.2 Spécifications fonctionnelles et diagrammes de cas d’utilisation . . . 38
5.3.1 5.2.1 Diagramme de cas d’utilisation global — Sprint 3 . . . . . 38
5.3.2 5.2.2 Le cas d’utilisation « Créer un cours » (Formateur) . . . . 39
5.4 5.3 Diagrammes de séquence . . . . . . . . . . . . . . . . . . . . . . . . 39
5.4.1 5.3.1 Diagramme de séquence « Créer un cours » . . . . . . . . 40
5.5 5.4 Codage et tests . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 40
5.5.1 5.4.1 Technologies spécifiques au Sprint 3 . . . . . . . . . . . . . 40
5.5.2 5.4.2 Interfaces réalisées . . . . . . . . . . . . . . . . . . . . . . 41
5.6 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 42
6 Sprint 4 — Quiz, Évaluations et Intelligence Artificielle 44
6.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 44
6.2 6.1 Backlog du Sprint 4 . . . . . . . . . . . . . . . . . . . . . . . . . . . 44
6.3 6.2 Spécifications fonctionnelles et diagrammes de cas d’utilisation . . . 45
6.3.1 6.2.1 Diagramme de cas d’utilisation global — Sprint 4 . . . . . 45
6.3.2 6.2.2 Le cas d’utilisation « Créer un quiz » (Formateur) . . . . . 46
6.3.3 6.2.3 Le cas d’utilisation « Passer un quiz » (Étudiant) . . . . . 47
6.3.4 6.2.4 Le cas d’utilisation « Test de placement linguistique » . . 48
6.3.5 6.2.5 Le cas d’utilisation « Chatbot IA (EduBot) » . . . . . . . 49
6.4 6.3 Diagrammes de séquence . . . . . . . . . . . . . . . . . . . . . . . . 49
6.4.1 6.3.1 Diagramme de séquence « Créer un quiz avec IA » . . . . 49
6.4.2 6.3.2 Diagramme de séquence « Test de placement IA » . . . . . 51
6.4.3 6.3.3 Diagramme de séquence « Chatbot IA contextuel » . . . . 51
6.5 6.4 Codage et tests . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 52
6.5.1 6.4.1 Technologies spécifiques au Sprint 4 . . . . . . . . . . . . . 52
6.5.2 6.4.2 Interfaces réalisées . . . . . . . . . . . . . . . . . . . . . . 52
6.6 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 54
7 Sprint 5 — Messagerie, Notifications et Supervision Admin 55
7.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 55
7.2 7.1 Backlog du Sprint 5 . . . . . . . . . . . . . . . . . . . . . . . . . . . 55
7.3 7.2 Spécifications fonctionnelles et diagrammes de cas d’utilisation . . . 56
7.3.1 7.2.1 Diagramme de cas d’utilisation global — Sprint 5 . . . . . 56
7.4 7.3 Diagrammes de séquence . . . . . . . . . . . . . . . . . . . . . . . . 56
7.4.1 7.3.1 Diagramme de séquence « Chat en temps réel » . . . . . . 57
7.5 7.4 Codage et tests . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 57
7.5.1 7.4.1 Technologies spécifiques au Sprint 5 . . . . . . . . . . . . . 57
VI
7.5.2 7.4.2 Interfaces réalisées . . . . . . . . . . . . . . . . . . . . . . 58
7.6 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 59
8 Sprint 6 — Business Intelligence, Gamification et Finalisation 60
8.1 Introduction . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 60
8.2 8.1 Backlog du Sprint 6 . . . . . . . . . . . . . . . . . . . . . . . . . . . 60
8.3 8.2 Spécifications fonctionnelles et diagrammes de cas d’utilisation . . . 61
8.3.1 8.2.1 Diagramme de cas d’utilisation « Gamification » . . . . . . 61
8.3.2 8.2.2 Diagramme de séquence « Attribution d’XP et badges » . 62
8.4 8.3 Codage et tests . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 62
8.4.1 8.3.1 Business Intelligence . . . . . . . . . . . . . . . . . . . . . 62
8.4.2 8.3.2 Système de gamification . . . . . . . . . . . . . . . . . . . 63
8.4.3 8.3.3 Centre d’aide . . . . . . . . . . . . . . . . . . . . . . . . . 64
8.5 8.4 Environnement de développement . . . . . . . . . . . . . . . . . . . 65
8.5.1 8.4.1 Environnement matériel . . . . . . . . . . . . . . . . . . . 65
8.5.2 8.4.2 Environnement logiciel . . . . . . . . . . . . . . . . . . . . 65
8.6 8.5 Technologies et outils utilisés . . . . . . . . . . . . . . . . . . . . . 66
8.6.1 8.5.1 Technologies Frontend . . . . . . . . . . . . . . . . . . . . 67
8.6.2 8.5.2 Technologies Backend . . . . . . . . . . . . . . . . . . . . . 68
8.6.3 8.5.3 Intelligence Artificielle . . . . . . . . . . . . . . . . . . . . 69
8.6.4 8.5.4 Statistiques du projet . . . . . . . . . . . . . . . . . . . . . 69
8.7 Conclusion . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 69
Conclusion générale 71
Bibliographie / Webographie 73
VII
Table des figures
1.1 Logo de Smart Tech Mahdia . . . . . . . . . . . . . . . . . . . . . . . . 2
1.2 Cycle de vie SCRUM . . . . . . . . . . . . . . . . . . . . . . . . . . . . 8
2.1 Architecture trois-tiers de l’application . . . . . . . . . . . . . . . . . . 13
2.2 Architecture technique détaillée . . . . . . . . . . . . . . . . . . . . . . 14
2.3 Diagramme de classe global . . . . . . . . . . . . . . . . . . . . . . . . 16
2.4 Découpage du projet en sprints . . . . . . . . . . . . . . . . . . . . . . 17
3.1 Diagramme de cas d’utilisation global — Sprint 1 . . . . . . . . . . . . 20
3.2 Diagramme du cas d’utilisation « S’inscrire » . . . . . . . . . . . . . . . 21
3.3 Diagramme du cas d’utilisation « S’authentifier » . . . . . . . . . . . . 22
3.4 Diagramme de séquence « S’inscrire » . . . . . . . . . . . . . . . . . . . 23
3.5 Diagramme de séquence « S’authentifier » . . . . . . . . . . . . . . . . 23
3.6 Interface — Landing Page . . . . . . . . . . . . . . . . . . . . . . . . . 24
3.7 Interface — Page Packs d’apprentissage . . . . . . . . . . . . . . . . . . 25
3.8 Interface — Modal d’authentification . . . . . . . . . . . . . . . . . . . 25
4.1 Diagramme de cas d’utilisation global — Sprint 2 . . . . . . . . . . . . 29
4.2 Diagramme du cas d’utilisation « Gérer les utilisateurs » . . . . . . . . 29
4.3 Diagramme du cas d’utilisation « Gérer les classes » . . . . . . . . . . . 30
4.4 Diagramme du cas d’utilisation « S’inscrire et payer » . . . . . . . . . . 31
4.5 Diagramme de séquence « Gestion des classes (Admin) » . . . . . . . . 33
4.6 Diagramme de séquence « Paiement Stripe » . . . . . . . . . . . . . . . 34
4.7 Interface — Tableau de bord administrateur . . . . . . . . . . . . . . . 35
4.8 Interface — Gestion des classes . . . . . . . . . . . . . . . . . . . . . . 35
4.9 Interface — Page d’inscription multi-étapes . . . . . . . . . . . . . . . 36
5.1 Diagramme de cas d’utilisation global — Sprint 3 . . . . . . . . . . . . 38
5.2 Diagramme du cas d’utilisation « Créer un cours » . . . . . . . . . . . 39
5.3 Diagramme de séquence « Créer un cours » . . . . . . . . . . . . . . . 40
5.4 Interface — Dashboard formateur . . . . . . . . . . . . . . . . . . . . . 41
5.5 Interface — CourseCreator . . . . . . . . . . . . . . . . . . . . . . . . . 41
5.6 Interface — Consultation de cours (Étudiant) . . . . . . . . . . . . . . 42
5.7 Interface — Session live (Jitsi Meet) . . . . . . . . . . . . . . . . . . . 42
6.1 Diagramme de cas d’utilisation global — Sprint 4 . . . . . . . . . . . . 45
6.2 Diagramme du cas d’utilisation « Créer un quiz » . . . . . . . . . . . . 46
VIII
6.3 Diagramme du cas d’utilisation « Passer un quiz » . . . . . . . . . . . . 47
6.4 Diagramme du cas d’utilisation « Test de placement linguistique » . . . 48
6.5 Diagramme du cas d’utilisation « Chatbot IA (EduBot) » . . . . . . . 49
6.6 Diagramme de séquence « Créer un quiz avec IA » . . . . . . . . . . . 50
6.7 Diagramme de séquence « Test de placement IA » . . . . . . . . . . . . 51
6.8 Diagramme de séquence « Chatbot IA contextuel » . . . . . . . . . . . 51
6.9 Interface — Gestion des quiz (Formateur) . . . . . . . . . . . . . . . . 52
6.10 Interface — Page Quiz (Étudiant) . . . . . . . . . . . . . . . . . . . . . 53
6.11 Interface — Test de placement linguistique . . . . . . . . . . . . . . . . 53
6.12 Interface — Chatbot IA (EduBot) . . . . . . . . . . . . . . . . . . . . . 54
7.1 Diagramme de cas d’utilisation global — Sprint 5 . . . . . . . . . . . . 56
7.2 Diagramme de séquence « Chat en temps réel » . . . . . . . . . . . . . 57
7.3 Interface — Messagerie temps réel . . . . . . . . . . . . . . . . . . . . . 58
7.4 Interface — Système de notifications . . . . . . . . . . . . . . . . . . . 58
8.1 Diagramme du cas d’utilisation « Gamification » . . . . . . . . . . . . 61
8.2 Diagramme de séquence « Attribution d’XP et badges » . . . . . . . . 62
8.3 Interface — Module Business Intelligence . . . . . . . . . . . . . . . . . 63
8.4 Interface — Gamification et classement . . . . . . . . . . . . . . . . . . 64
8.5 Interface — Centre d’aide et FAQ . . . . . . . . . . . . . . . . . . . . . 64
8.6 Schéma de la base de données (Prisma) . . . . . . . . . . . . . . . . . . 66
IX
Liste des tableaux
1.1 Fiche d’identité de Smart Tech Mahdia . . . . . . . . . . . . . . . . . . 3
1.2 Étude des solutions e-learning internationales . . . . . . . . . . . . . . 5
1.3 Tableau comparatif des plateformes e-learning . . . . . . . . . . . . . . 6
1.4 Rôles SCRUM dans le projet . . . . . . . . . . . . . . . . . . . . . . . . 8
2.1 Identification des acteurs . . . . . . . . . . . . . . . . . . . . . . . . . . 10
2.2 Besoins fonctionnels de l’étudiant . . . . . . . . . . . . . . . . . . . . . 11
2.3 Besoins fonctionnels du formateur . . . . . . . . . . . . . . . . . . . . . 11
2.4 Besoins fonctionnels de l’administrateur . . . . . . . . . . . . . . . . . . 12
2.5 Besoins non fonctionnels . . . . . . . . . . . . . . . . . . . . . . . . . . 13
2.6 Modèles principaux de la base de données . . . . . . . . . . . . . . . . 15
2.7 Backlog du produit — Vue générale . . . . . . . . . . . . . . . . . . . . 17
3.1 Backlog du Sprint 1 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 19
3.2 Description textuelle « S’inscrire » . . . . . . . . . . . . . . . . . . . . 21
3.3 Description textuelle « S’authentifier » . . . . . . . . . . . . . . . . . . 22
4.1 Backlog du Sprint 2 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 27
4.2 Description textuelle « Gérer les utilisateurs » . . . . . . . . . . . . . . 30
4.3 Description textuelle « Gérer les classes » . . . . . . . . . . . . . . . . . 31
4.4 Description textuelle « S’inscrire et payer » . . . . . . . . . . . . . . . . 32
5.1 Backlog du Sprint 3 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 37
5.2 Description textuelle « Créer un cours » . . . . . . . . . . . . . . . . . 39
6.1 Backlog du Sprint 4 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 44
6.2 Description textuelle « Créer un quiz » . . . . . . . . . . . . . . . . . . 46
6.3 Description textuelle « Passer un quiz » . . . . . . . . . . . . . . . . . 47
6.4 Description textuelle « Test de placement » . . . . . . . . . . . . . . . 48
6.5 Description textuelle « Chatbot IA » . . . . . . . . . . . . . . . . . . . 49
7.1 Backlog du Sprint 5 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 55
8.1 Backlog du Sprint 6 . . . . . . . . . . . . . . . . . . . . . . . . . . . . . 60
8.2 Description des machines de développement . . . . . . . . . . . . . . . 65
8.3 Environnement logiciel de développement . . . . . . . . . . . . . . . . . 65
8.4 Technologies Frontend . . . . . . . . . . . . . . . . . . . . . . . . . . . 67
8.5 Technologies Backend . . . . . . . . . . . . . . . . . . . . . . . . . . . . 68
X
8.6 Technologies Intelligence Artificielle . . . . . . . . . . . . . . . . . . . . 69
8.7 Statistiques finales du projet . . . . . . . . . . . . . . . . . . . . . . . . 69
XI
Liste des abréviations
Abréviation Signification
IA Intelligence Artificielle
API Application Programming Interface
CRUD Create, Read, Update, Delete
JWT JSON Web Token
LLM Large Language Model
MCD Modèle Conceptuel de Données
ORM Object-Relational Mapping
PFE Projet de Fin d’Études
QCM Questionnaire à Choix Multiples
REST Representational State Transfer
RIB Relevé d’Identité Bancaire
SDK Software Development Kit
SPA Single Page Application
SP Story Points
SSE Server-Sent Events
UML Unified Modeling Language
URL Uniform Resource Locator
XP Experience Points
XII
Introduction générale
Le secteur de l’éducation connaît une transformation profonde à l’échelle mondiale,
accélérée par les progrès technologiques et, plus récemment, par les défis posés par la
pandémie de COVID-19. Le e-learning s’est imposé comme une alternative incontournable aux modes d’enseignement traditionnels, offrant flexibilité, personnalisation et
accessibilité.
En Tunisie, ce mouvement de digitalisation pédagogique se heurte encore à de
nombreux obstacles : manque de centralisation des ressources, absence d’outils de suivi
personnalisé, communication fragmentée entre acteurs, et inexistence de mécanismes
automatisés d’évaluation du niveau des apprenants.
C’est dans ce contexte que s’inscrit notre projet de fin d’études, réalisé au sein de
Smart Tech Mahdia : la conception et le développement d’EDU PLUS Academy,
une plateforme web e-learning complète et innovante, spécifiquement adaptée au marché
éducatif tunisien.
Notre travail s’organise comme suit :
— Le premier chapitre pose le cadre général du projet, présente l’entreprise d’accueil,
identifie la problématique et justifie les choix méthodologiques.
— Le deuxième chapitre (Sprint 0) est consacré à l’analyse et la spécification des
besoins, l’architecture technique et le backlog produit.
— Le troisième chapitre (Sprint 1) couvre l’espace visiteur et le système d’authentification.
— Le quatrième chapitre (Sprint 2) présente l’espace administrateur et le flux
complet d’inscription avec paiement.
— Le cinquième chapitre (Sprint 3) construit le cœur pédagogique : dashboards,
cours multimédia et sessions live.
— Le sixième chapitre (Sprint 4) aborde le système de quiz, d’évaluation et d’intelligence artificielle.
— Le septième chapitre (Sprint 5) traite la messagerie instantanée, les notifications
et la supervision admin.
— Le huitième chapitre (Sprint 6) couvre le module Business Intelligence, la gamification, le centre d’aide et l’environnement technique.
1
Chapitre 1
Cadre général du projet
1.1 Introduction
Ce premier chapitre a pour objectif de présenter le cadre général dans lequel s’inscrit
notre projet de fin d’études. Nous commençons par la présentation de l’entreprise
d’accueil Smart Tech Mahdia, puis nous définissons la problématique, réalisons une
étude de l’existant et présentons la solution proposée ainsi que la méthodologie de
travail adoptée.
1.2 1.1 Présentation de l’entreprise d’accueil
Smart Tech Mahdia est une entreprise technologique basée à Mahdia, Tunisie,
spécialisée dans le développement de solutions numériques innovantes. L’entreprise
intervient dans plusieurs domaines :
— Développement web et mobile : Conception et réalisation d’applications sur
mesure.
— Solutions e-learning : Plateformes éducatives intégrant les dernières technologies.
— Conseil en transformation numérique : Accompagnement des entreprises dans
leur digitalisation.
— Intelligence artificielle : Intégration de solutions IA dans les produits numériques.
Figure 1 : Logo de Smart Tech Mahdia
Figure 1.1. Logo de Smart Tech Mahdia
2
Table 1.1. Fiche d’identité de Smart Tech Mahdia
Information Détail
Nom Smart Tech Mahdia
Siège social Mahdia, Tunisie
Adresse email smart.tech.mahdia@gmail.com
Téléphone +216 40 507 793
Domaines
d’activité
Développement web/mobile, e-learning, Intelligence Artificielle
1.3 1.2 Présentation du projet
1.3.1 1.2.1 Cadre du projet
Notre projet de fin d’études s’inscrit dans le cadre de l’obtention de la licence en
informatique à l’Institut Supérieur d’Informatique de Mahdia (ISIMA). Il a été réalisé
au sein de l’entreprise Smart Tech Mahdia durant l’année universitaire 2024/2025.
Le projet consiste à concevoir et développer EDU PLUS Academy, une plateforme
web e-learning complète intégrant : un système d’inscription et d’authentification
sécurisé, une gestion de packs d’apprentissage par cycles éducatifs et langues, un
espace formateur avec création de cours multimédia, un espace étudiant avec suivi de
progression, un système de quiz et d’évaluations avec génération par IA, un tableau de
bord administrateur complet, une messagerie en temps réel, des sessions live via Jitsi
Meet, un chatbot IA pédagogique, un système de gamification (XP, niveaux, badges,
classement) ainsi qu’un module de Business Intelligence.
1.3.2 1.2.2 Objectifs du projet
Les objectifs principaux du projet sont :
1. Centraliser l’ensemble du processus pédagogique sur une seule plateforme.
2. Offrir une expérience utilisateur moderne et intuitive pour les trois acteurs (administrateur, formateur, étudiant).
3. Automatiser l’évaluation initiale des étudiants en langues grâce à l’intelligence
artificielle.
4. Faciliter la communication entre formateurs et étudiants en temps réel.
5. Permettre un suivi détaillé de la progression des étudiants.
6. Gérer les abonnements et les paiements de manière structurée.
7. Motiver les apprenants grâce à un système de gamification complet.
3
8. Analyser les performances pédagogiques et financières via un module Business
Intelligence.
1.4 1.3 Problématique
Le système éducatif tunisien fait face à plusieurs défis majeurs :
— Manque de centralisation : Les contenus pédagogiques sont dispersés entre
plusieurs supports (papier, fichiers PDF, groupes Facebook), rendant difficile l’accès
structuré au savoir.
— Absence de suivi personnalisé : Les formateurs ne disposent pas d’outils efficaces
pour suivre individuellement la progression de chaque étudiant.
— Communication fragmentée : Les échanges entre formateurs et étudiants se font
via des canaux non sécurisés et non structurés (WhatsApp, Facebook Messenger).
— Évaluation initiale inexistante : Il n’existe pas de mécanisme automatisé pour
évaluer le niveau des étudiants, particulièrement en langues étrangères.
— Gestion administrative complexe : La gestion des inscriptions, des groupes, des
emplois du temps et des paiements se fait essentiellement de manière manuelle.
— Faible engagement des apprenants : L’absence de mécanismes de motivation
réduit la persévérance des étudiants dans leur parcours d’apprentissage.
1.5 1.4 Étude de l’existant
Avant de proposer notre solution, nous avons étudié les plateformes e-learning
existantes sur le marché afin d’identifier leurs forces et leurs limites.
4
1.5.1 1.4.1 Solutions internationales
Table 1.2. Étude des solutions e-learning internationales
Plateforme Points forts Limites
Moodle Open source, personnalisable,
large communauté
Interface vieillissante, complexité de configuration, non
adapté au contexte tunisien
Google
Classroom
Gratuit, intégration Google,
simple d’utilisation
Fonctionnalités limitées, pas de
gestion d’abonnements, pas de
test de placement
Udemy /
Coursera
Contenu riche, certifications reconnues
Modèle marketplace inadapté
aux établissements locaux, coût
élevé, pas de gestion de groupes
1.5.2 1.4.2 Solutions locales tunisiennes
Les solutions locales existantes souffrent généralement de : interfaces non modernes
et non responsives, absence de fonctionnalités de communication en temps réel, pas
d’intégration d’intelligence artificielle, et gestion limitée des cycles éducatifs spécifiques
au système tunisien.
5
1.5.3 1.4.3 Synthèse comparative
Table 1.3. Tableau comparatif des plateformes e-learning
Fonctionnalité Moodle Classroom Udemy EDU
PLUS
Packs par cycle tunisien – – – ✓
Test de placement IA – – – ✓
Messagerie temps réel Via
plugin
– – ✓
Sessions live intégrées Via
plugin
Google
Meet
– ✓ (Jitsi)
Gestion abonnements – – ✓ ✓
Interface moderne – ✓ ✓ ✓
Cours multimédia ✓ Limité ✓ ✓
Quiz et évaluations ✓ ✓ ✓ ✓
Gamification (XP, badges) Via
plugin
– – ✓
Chatbot IA pédagogique – – – ✓
Business Intelligence – – – ✓
1.6 1.5 Solution proposée
EDU PLUS Academy est notre réponse à ces problématiques. Il s’agit d’une
plateforme web e-learning complète qui offre :
1. Un système de packs structuré adapté au système éducatif tunisien :
— Packs académiques : Primaire (3e – 6e
), Collège (7e – 9e
), Secondaire (1re –
Bac)
— Packs langues : Anglais, Français, Espagnol, Allemand, Turc, Italien (niveaux
A1 à C2)
2. Trois espaces dédiés :
— Étudiant : Inscription, test de placement, consultation de cours, suivi de progression, quiz, gamification.
— Formateur : Création de cours multimédia, gestion des quiz, monitoring des
étudiants, sessions live.
— Administrateur : Gestion des utilisateurs, classes, abonnements, paiements,
notifications, statistiques BI.
6
3. Des fonctionnalités innovantes :
— Test de placement linguistique généré par IA (Groq AI / LLaMA 3.3)
— Génération automatique de quiz depuis un fichier PDF grâce à l’IA
— Messagerie en temps réel (Socket.IO)
— Sessions live intégrées (Jitsi Meet)
— Chatbot IA contextuel pour l’assistance pédagogique
— Recommandations IA personnalisées basées sur le profil de l’étudiant
— Cours multimédia (vidéo, PDF, audio, texte)
— Système de gamification complet : XP, 6 niveaux, 16 badges, séries d’activité et
classement
— Module Business Intelligence avec indicateurs de performance avancés
1.7 1.6 Méthodologie de travail
1.7.1 1.6.1 Méthodes Agiles
Les méthodes Agiles sont des approches de gestion de projet et de développement
logiciel fondées sur des cycles itératifs et incrémentaux. Elles privilégient la collaboration, l’adaptabilité et la livraison continue de valeur. Contrairement aux approches
traditionnelles en cascade, les méthodes Agiles permettent de s’adapter rapidement
aux changements de besoins et de livrer régulièrement des incréments fonctionnels du
produit.
1.7.2 1.6.2 Pourquoi SCRUM ?
Parmi les méthodes Agiles, nous avons choisi SCRUM pour les raisons suivantes :
Flexibilité (capacité d’adaptation aux changements de spécifications), Transparence
(visibilité permanente sur l’avancement du projet), Itérations courtes (livraison régulière de fonctionnalités utilisables — sprints de 2 à 2,5 semaines), Rétroaction
continue (amélioration continue basée sur les retours), Organisation par fonctionnalité (chaque sprint construit un flux fonctionnel complet traversant les trois
espaces).
7
1.7.3 1.6.3 Les rôles SCRUM dans notre projet
Table 1.4. Rôles SCRUM dans le projet
Rôle Membre Responsabilité
Product
Owner
Encadrant Smart Tech Définition des besoins et priorisation
du backlog
Scrum Master Encadrant ISIMA Facilitation, suivi méthodologique
Équipe de développement
Ahmed Khalil LOUKIL
& Mohamed Aziz
MASRI
Conception, développement et tests
1.7.4 1.6.4 Langage de modélisation : UML
Pour la modélisation de notre système, nous avons utilisé le langage UML (Unified
Modeling Language), standard de modélisation en génie logiciel. Les diagrammes utilisés
incluent : diagrammes de cas d’utilisation (global et détaillé par sprint), diagrammes de
séquence système détaillés, et diagramme de classe global.
Figure 2 : Cycle de vie SCRUM
Figure 1.2. Cycle de vie SCRUM
1.8 Conclusion
Dans ce chapitre, nous avons présenté le cadre général de notre projet, identifié
la problématique du marché éducatif tunisien et justifié notre choix méthodologique.
L’étude de l’existant a confirmé qu’aucune solution actuelle ne couvre l’ensemble des
besoins identifiés, ce qui légitime pleinement le développement d’EDU PLUS Academy.
8
Le chapitre suivant sera consacré à l’analyse et la spécification détaillée des besoins de
notre application.
9
Chapitre 2
Sprint 0 — Analyse et spécification
des besoins
2.1 Introduction
Le Sprint 0 constitue la phase préparatoire de notre projet. Il est consacré à l’analyse
approfondie des besoins, la définition de l’architecture technique, la conception du
modèle de données et la planification du backlog produit. Ce sprint pose les fondations
sur lesquelles repose l’ensemble du développement.
2.2 2.1 Identification des acteurs
Notre plateforme EDU PLUS Academy met en interaction trois acteurs principaux :
Table 2.1. Identification des acteurs
Acteur Description
Étudiant Utilisateur principal qui s’inscrit, passe le test de placement,
consulte les cours, suit sa progression, passe des quiz, communique
avec ses formateurs et consulte son classement de gamification.
Formateur Enseignant qui crée et gère les cours multimédia, crée des quiz
(avec assistance IA), anime les sessions live, suit la progression de
ses étudiants et communique avec eux.
Administrateur Gestionnaire qui supervise l’ensemble de la plateforme : utilisateurs, packs, classes, abonnements, paiements, notifications, tests
de placement et statistiques BI.
2.3 2.2 Spécification des besoins fonctionnels
2.3.1 2.2.1 Besoins fonctionnels de l’étudiant
10
Table 2.2. Besoins fonctionnels de l’étudiant
ID Besoin fonctionnel
BF-E01 S’inscrire sur la plateforme (nom, email, téléphone, adresse, mot de
passe)
BF-E02 Vérifier son email via un code de vérification
BF-E03 S’authentifier avec email et mot de passe
BF-E04 Choisir un ou plusieurs packs d’apprentissage (académique ou
langue)
BF-E05 Effectuer le paiement (RIB ou Stripe)
BF-E06 Passer un test de placement linguistique généré par IA
BF-E07 Consulter les cours assignés (vidéo, PDF, audio, texte)
BF-E08 Suivre sa progression (leçons complétées, pourcentage d’avancement)
BF-E09 Passer des quiz d’évaluation
BF-E10 Participer aux sessions live via Jitsi Meet
BF-E11 Communiquer avec les formateurs via la messagerie temps réel
BF-E12 Consulter et modifier son profil
BF-E13 Gérer ses abonnements
BF-E14 Interagir avec le chatbot IA pour l’assistance pédagogique
BF-E15 Recevoir des recommandations IA personnalisées
BF-E16 Consulter son profil de gamification (XP, niveau, badges, classement)
BF-E17 Visualiser le classement (leaderboard) global et par groupe
2.3.2 2.2.2 Besoins fonctionnels du formateur
Table 2.3. Besoins fonctionnels du formateur
ID Besoin fonctionnel
BF-F01 S’authentifier sur la plateforme
BF-F02 Consulter son tableau de bord avec statistiques
BF-F03 Créer des cours multimédia (vidéo, PDF, audio, contenu texte riche)
BF-F04 Organiser les cours en modules et leçons structurées
BF-F05 Créer et gérer des quiz d’évaluation
BF-F06 Générer des quiz automatiquement depuis un PDF grâce à l’IA
BF-F07 Suivre la progression de ses étudiants (monitoring)
BF-F08 Consulter les statistiques détaillées des quiz
BF-F09 Planifier et animer des sessions live (Jitsi Meet)
11
ID Besoin fonctionnel
BF-F10 Communiquer avec les étudiants via la messagerie temps réel
BF-F11 Gérer son profil et ses spécialisations
BF-F12 Publier ou dépublier ses cours
2.3.3 2.2.3 Besoins fonctionnels de l’administrateur
Table 2.4. Besoins fonctionnels de l’administrateur
ID Besoin fonctionnel
BF-A01 S’authentifier sur le tableau de bord administrateur
BF-A02 Gérer les utilisateurs (CRUD, vérification, changement de rôle)
BF-A03 Gérer les packs d’apprentissage
BF-A04 Gérer les niveaux et les classes (groupes)
BF-A05 Gérer les abonnements et vérifier les paiements
BF-A06 Affecter les formateurs aux spécialisations et groupes
BF-A07 Gérer les tests de placement linguistique
BF-A08 Superviser les cours publiés
BF-A09 Envoyer des notifications ciblées aux utilisateurs
BF-A10 Consulter le tableau de bord Business Intelligence
BF-A11 Analyser les performances financières, pédagogiques et les taux
d’inscription
12
2.4 2.3 Besoins non fonctionnels
Table 2.5. Besoins non fonctionnels
Catégorie Description
Performance Temps de réponse API < 500ms pour 95% des requêtes ; chargement initial de la SPA < 3s.
Sécurité Authentification JWT, hachage bcrypt des mots de passe,
CORS, protection Helmet, validation des entrées.
Scalabilité Architecture stateless permettant la mise à l’échelle horizontale.
Disponibilité Taux de disponibilité cible ≥ 99,5% en production.
Maintenabilité Code TypeScript typé, architecture modulaire, documentation
des API.
Ergonomie Interface responsive (mobile-first), respect des normes UX/UI
modernes.
2.5 2.4 Architecture technique
2.5.1 2.4.1 Architecture trois-tiers
La plateforme repose sur une architecture trois-tiers classique :
Figure 3 : Architecture trois-tiers de l’application
Figure 2.1. Architecture trois-tiers de l’application
13
2.5.2 2.4.2 Architecture technique détaillée
Figure 4 : Architecture technique détaillée
Figure 2.2. Architecture technique détaillée
14
2.6 2.5 Modèle de données
Table 2.6. Modèles principaux de la base de données
Modèle Description
User Utilisateur (étudiant, formateur, administrateur) avec rôle, profil et statut de vérification
Pack Pack d’apprentissage (académique ou langue) avec niveaux
associés
Level Niveau d’apprentissage (ex : 3ème, Bac, A1, B2)
Group Groupe d’étudiants associé à un niveau et un formateur
Course Cours créé par un formateur avec modules et leçons
Module Module regroupant plusieurs leçons
Lesson Leçon avec contenu multimédia (vidéo, PDF, audio, texte)
Quiz Quiz avec questions QCM (manuel ou généré par IA)
QuizAttempt Tentative de quiz avec score et réponses
UserSubscription Abonnement d’un étudiant à un pack
Payment Paiement (Stripe ou RIB) avec statut
Message Message de la messagerie temps réel
Notification Notification ciblée (ALL, STUDENTS, TRAINERS, GROUP,
PACK)
GamificationProfileProfil de gamification (XP, niveau, badges)
Badge Badge avec critères d’attribution
ChatMessage Message du chatbot IA (EduBot)
LanguageTestResultRésultat du test de placement linguistique
LessonProgress Progression d’un étudiant sur une leçon
15
Figure 5 : Diagramme de classe global
Figure 2.3. Diagramme de classe global
16
2.7 2.6 Backlog du produit
Table 2.7. Backlog du produit — Vue générale
Sprint Thème Story
Points
Durée
Sprint 0 Analyse et conception – 1 semaine
Sprint 1 Espace Visiteur et Authentification 65 SP 2 semaines
Sprint 2 Espace Admin (Base) et Inscriptions 81 SP 2,5
semaines
Sprint 3 Espace Formateur et Étudiant (Cours, Live) 100 SP 2,5
semaines
Sprint 4 Quiz, Évaluations et IA 95 SP 2,5
semaines
Sprint 5 Messagerie, Notifications et Supervision 88 SP 2 semaines
Sprint 6 BI, Gamification et Finalisation 100 SP 2,5
semaines
Total 529 SP 15
semaines
2.8 2.7 Planning et découpage en sprints
Figure 6 : Découpage du projet en sprints (Diagramme de Gantt)
Figure 2.4. Découpage du projet en sprints
17
2.9 Conclusion
Ce Sprint 0 a permis de poser les fondations solides de notre projet : identification
des acteurs, spécification complète des besoins, définition de l’architecture technique et
planification du backlog. Le chapitre suivant présente la réalisation du premier sprint,
couvrant l’espace visiteur et le système d’authentification.
18
Chapitre 3
Sprint 1 — Espace Visiteur et Authentification
3.1 Introduction
Le premier sprint s’attache à mettre en place la vitrine publique de la plateforme et
le système d’authentification. L’espace visiteur permet à tout utilisateur non connecté
de découvrir l’offre d’EDU PLUS Academy, tandis que le module d’authentification
assure l’inscription sécurisée et la connexion des utilisateurs.
3.2 3.1 Backlog du Sprint 1
Table 3.1. Backlog du Sprint 1
ID Tâche Assigné SP Label
Espace Visiteur
S1-01 Landing Page : Hero, navbar, packs,
À propos, Footer
Aziz 8 Frontend
S1-02 Page Packs publique : Listing des
packs
Aziz 5 Frontend
Authentification
S1-03 Modal Auth : Login/Register, sélection du rôle
Khalil 8 Frontend
S1-04 API Auth : Register, Login, vérification JWT
Khalil 8 Backend
S1-05 Vérification email : Code 6 chiffres,
renvoi
Khalil 5 Fullstack
S1-06 Reset mot de passe : Email + token
sécurisé
Khalil 5 Fullstack
S1-07 Middleware Auth : Vérification JWT,
rôles
Khalil 5 Backend
Gestion des packs (Admin)
19
ID Tâche Assigné SP Label
S1-08 CRUD Packs & Niveaux : API complète + interface
Khalil 13 Fullstack
S1-09 Page Packs (Étudiant) : Vue catalogue
Aziz 8 Frontend
Total Sprint 1 : 65 SP
3.3 3.2 Spécifications fonctionnelles et diagrammes
de cas d’utilisation
3.3.1 3.2.1 Diagramme de cas d’utilisation global — Sprint 1
Figure 7 : Diagramme de cas d’utilisation global — Sprint 1
Figure 3.1. Diagramme de cas d’utilisation global — Sprint 1
20
3.3.2 3.2.2 Le cas d’utilisation « S’inscrire »
Figure 8 : Diagramme du cas d’utilisation « S’inscrire »
Figure 3.2. Diagramme du cas d’utilisation « S’inscrire »
Table 3.2. Description textuelle « S’inscrire »
Cas d’utilisation S’inscrire sur la plateforme
Acteurs Visiteur
Pré-condition L’utilisateur n’a pas encore de compte
Post-condition Le compte est créé et l’email de vérification est envoyé
Scénario principal 1. Le visiteur clique sur « S’inscrire »
2. Il saisit ses informations (nom, email, téléphone, mot de
passe, rôle)
3. Le système valide les données et crée le compte
4. Un email avec un code de vérification à 6 chiffres est
envoyé
5. L’utilisateur saisit le code et son compte est activé
Scénario alternatif Si l’email existe déjà, le système affiche un message d’erreur
21
3.3.3 3.2.3 Le cas d’utilisation « S’authentifier »
Figure 9 : Diagramme du cas d’utilisation « S’authentifier »
Figure 3.3. Diagramme du cas d’utilisation « S’authentifier »
Table 3.3. Description textuelle « S’authentifier »
Cas d’utilisation S’authentifier
Acteurs Étudiant, Formateur, Administrateur
Pré-condition L’utilisateur possède un compte vérifié
Post-condition L’utilisateur est redirigé vers son tableau de bord
Scénario principal 1. L’utilisateur saisit son email et mot de passe
2. Le système vérifie les credentials via bcrypt
3. Un token JWT est généré et retourné au client
4. L’utilisateur est redirigé selon son rôle
Scénario alternatif Credentials incorrects : message d’erreur affiché
3.4 3.3 Diagrammes de séquence
22
3.4.1 3.3.1 Diagramme de séquence « S’inscrire »
Figure 11 : Diagramme de séquence « S’inscrire »
Figure 3.4. Diagramme de séquence « S’inscrire »
3.4.2 3.3.2 Diagramme de séquence « S’authentifier »
Figure 12 : Diagramme de séquence « S’authentifier »
Figure 3.5. Diagramme de séquence « S’authentifier »
23
3.5 3.4 Codage et tests
3.5.1 3.4.1 Technologies spécifiques au Sprint 1
— Frontend : React 19, TypeScript, Tailwind CSS, Framer Motion, React Router
DOM 7
— Backend : Express.js, bcrypt (hashage des mots de passe), Nodemailer (envoi
d’emails)
— Authentification : JSON Web Token (JWT), middleware de vérification des rôles
3.5.2 3.4.2 Interfaces réalisées
Landing Page
La page d’accueil présente la plateforme avec : Hero section avec titre accrocheur et
appel à l’action, navigation principale avec liens vers les sections, section de présentation
des packs d’apprentissage, carrousel d’images (HeroCarousel), témoignages et statistiques
de la plateforme, Footer avec informations de contact et liens utiles.
Figure 14 : Interface — Landing Page (EDU PLUS Academy)
Figure 3.6. Interface — Landing Page
Page Packs d’apprentissage
Interface de présentation des packs avec cartes interactives, affichage des prix et des
spécialités incluses, et bouton d’inscription rapide.
24
Figure 15 : Interface — Page Packs d’apprentissage
Figure 3.7. Interface — Page Packs d’apprentissage
Modal d’authentification
Interface d’authentification avec basculement Login/Register, sélection du rôle
(Étudiant/Formateur) lors de l’inscription, validation des champs en temps réel et
affichage des erreurs serveur.
Figure 16 : Interface — Modal d’authentification
Figure 3.8. Interface — Modal d’authentification
3.6 Conclusion
Ce premier sprint a posé les fondations de la plateforme avec un espace visiteur
attrayant et un système d’authentification robuste. Les pages publiques présentent l’offre
25
de la plateforme de manière professionnelle, et le flux d’inscription avec vérification par
email garantit la qualité des comptes créés. Le chapitre suivant sera consacré à l’espace
administrateur et au flux d’inscription complet avec paiement.
26
Chapitre 4
Sprint 2 — Espace Administrateur
et Inscriptions
4.1 Introduction
Le deuxième sprint permet à l’administrateur de configurer la plateforme tôt dans le
cycle de développement et finalise le flux d’inscription et de paiement pour les étudiants.
Avant de créer des cours, l’administrateur doit pouvoir valider les formateurs, gérer
les utilisateurs et structurer les classes/groupes. Parallèlement, l’étudiant finalise son
processus d’inscription par le choix d’un pack et le paiement.
Remarque
Logique fonctionnelle : L’administrateur configure la plateforme (validation des
formateurs, création des classes/groupes). L’étudiant finalise son inscription par le
paiement et est automatiquement affecté à un groupe.
4.2 4.1 Backlog du Sprint 2
Table 4.1. Backlog du Sprint 2
ID Tâche Assigné SP Label
Administration de Base
S2-01 AdminDashboard : Layout admin
(Overview, Users, Classes, Paiements)
Khalil 5 Frontend
S2-02 AdminOverview & API : KPIs globaux, Endpoint /admin/stats
Khalil 5 Frontend
S2-03 Profil Admin : Page de gestion du
profil administrateur
Khalil 3 Frontend
Gestion des Utilisateurs & Classes
S2-04 Gestion des Utilisateurs : Tableau
CRUD étudiants/formateurs
Khalil 8 Frontend
27
ID Tâche Assigné SP Label
S2-05 API Admin Users : CRUD complet
utilisateurs
Khalil 8 Backend
S2-06 ClassManagement : Gestion des
groupes par niveau/pack
Khalil 13 Frontend
Inscription & Paiement
S2-07 Page d’inscription multi-étapes :
Profil → Packs → Succès
Khalil 8 Frontend
S2-08 Sélection de packs & API : Interface
de choix, CRUD packs
Khalil 8 Fullstack
S2-09 Système de paiement : RIB + Stripe
(Checkout, webhook)
Khalil 13 Backend
S2-10 Auto-assignation aux groupes :
Après paiement
Khalil 5 Backend
S2-11 Gestion des Paiements (Admin) :
Interface de vérification
Khalil 5 Frontend
Total Sprint 2 : 81 SP
4.3 4.2 Spécifications fonctionnelles et diagrammes
de cas d’utilisation
28
4.3.1 4.2.1 Diagramme de cas d’utilisation global — Sprint 2
Figure 18 : Diagramme de cas d’utilisation global — Sprint 2
Figure 4.1. Diagramme de cas d’utilisation global — Sprint 2
4.3.2 4.2.2 Le cas d’utilisation « Gérer les utilisateurs » (Admin)
Figure 19 : Diagramme du cas d’utilisation « Gérer les utilisateurs »
Figure 4.2. Diagramme du cas d’utilisation « Gérer les utilisateurs »
29
Table 4.2. Description textuelle « Gérer les utilisateurs »
Cas d’utilisation Gérer les utilisateurs
Acteurs Administrateur
Pré-condition L’administrateur est authentifié avec le rôle ADMIN
Post-condition Les utilisateurs sont gérés (créés, modifiés, vérifiés, supprimés)
Scénario principal 1. L’admin accède à la page Gestion des Utilisateurs
2. Le système affiche le tableau des utilisateurs avec filtres
(rôle, statut)
3. L’admin peut créer, modifier, vérifier ou supprimer un
utilisateur
4. L’admin peut gérer les spécialisations des formateurs
5. L’admin peut rechercher un utilisateur par nom ou email
Scénario alternatif L’admin ne peut pas supprimer son propre compte
4.3.3 4.2.3 Le cas d’utilisation « Gérer les classes » (Admin)
Figure 20 : Diagramme du cas d’utilisation « Gérer les classes »
Figure 4.3. Diagramme du cas d’utilisation « Gérer les classes »
30
Table 4.3. Description textuelle « Gérer les classes »
Cas d’utilisation Gérer les classes et groupes
Acteurs Administrateur
Pré-condition L’administrateur est authentifié avec le rôle ADMIN
Post-condition Les groupes sont créés/modifiés et les étudiants sont affectés
Scénario principal 1. L’admin accède à la page ClassManagement
2. Le système affiche les niveaux avec leurs groupes et le
nombre d’étudiants
3. L’admin peut créer un nouveau groupe pour un niveau
donné
4. L’admin peut affecter des étudiants non assignés aux
groupes
5. L’admin peut consulter les détails d’un groupe (étudiants,
formateur, cours)
Scénario alternatif Si un groupe est plein, le système suggère d’en créer un
nouveau
4.3.4 4.2.4 Le cas d’utilisation « S’inscrire et payer » (Étudiant)
Figure 21 : Diagramme du cas d’utilisation « S’inscrire et payer »
Figure 4.4. Diagramme du cas d’utilisation « S’inscrire et payer »
31
Table 4.4. Description textuelle « S’inscrire et payer »
Cas d’utilisation S’inscrire et payer un pack
Acteurs Étudiant
Pré-condition L’étudiant est authentifié et son email est vérifié
Post-condition L’abonnement est activé et l’étudiant est assigné à un groupe
Scénario principal 1. L’étudiant accède à la page d’inscription multi-étapes
2. Étape 1 (Profil) : Saisie des informations complémentaires
3. Étape 2 (Packs) : Sélection d’un ou plusieurs packs
d’apprentissage
4. Le système calcule le prix total
5. L’étudiant choisit le mode de paiement (Stripe ou RIB)
6. Le paiement est traité (automatiquement via Stripe ou
manuellement via RIB)
7. Étape 3 (Succès) : Confirmation avec animation de
succès
Scénario alternatif Pour le paiement RIB, l’admin vérifie manuellement la preuve
4.4 4.3 Diagrammes de séquence
4.4.1 4.3.1 Diagramme de séquence « Gestion des classes (Admin) »
1. Admin → accède à ClassManagement depuis le Dashboard Admin
2. Frontend → GET /api/admin/levels (niveaux avec groupes et compteurs)
3. Frontend → GET /api/admin/users?unassigned=true (étudiants non affectés)
4. Backend → retourne les données agrégées depuis PostgreSQL via Prisma
5. Admin → sélectionne un niveau et un groupe puis affecte un étudiant
6. Frontend → POST /api/admin/groups/:id/assign avec l’userId
7. Backend → vérifie la capacité du groupe, ajoute l’étudiant et incrémente le compteur
32
Figure 22 : Diagramme de séquence « Gestion des classes (Admin) »
Figure 4.5. Diagramme de séquence « Gestion des classes (Admin) »
4.4.2 4.3.2 Diagramme de séquence « Paiement Stripe »
1. Étudiant → sélectionne les packs et clique sur « Payer par Stripe »
2. Frontend → POST /api/subscriptions/create-checkout avec les packs sélectionnés
3. Backend → crée une session Stripe Checkout avec les montants
4. Backend → retourne l’URL de la session Stripe au Frontend
5. Frontend → redirige l’étudiant vers la page de paiement Stripe
6. Stripe → traite le paiement et envoie un webhook au Backend
7. Backend → reçoit le webhook checkout.session.completed
8. Backend → active l’abonnement (status : ACTIVE) dans UserSubscription
9. Backend → assigne automatiquement l’étudiant à un groupe disponible
33
Figure 23 : Diagramme de séquence « Paiement Stripe »
Figure 4.6. Diagramme de séquence « Paiement Stripe »
4.5 4.4 Codage et tests
4.5.1 4.4.1 Technologies spécifiques au Sprint 2
— Frontend : React 19, TypeScript, Tailwind CSS, Framer Motion
— Backend : Express.js, Stripe SDK (paiements), Multer (upload preuve RIB)
— Base de données : PostgreSQL via Prisma ORM
4.5.2 4.4.2 Interfaces réalisées
Tableau de bord administrateur (AdminDashboard)
34
Figure 24 : Interface — Tableau de bord administrateur
Figure 4.7. Interface — Tableau de bord administrateur
Gestion des classes (ClassManagement)
Figure 25 : Interface — Gestion des classes
Figure 4.8. Interface — Gestion des classes
Page d’inscription multi-étapes
35
Figure 26 : Interface — Page d’inscription multi-étapes
Figure 4.9. Interface — Page d’inscription multi-étapes
4.6 Conclusion
Ce deuxième sprint a mis en place les fondations administratives de la plateforme
et finalisé le flux d’inscription des étudiants. L’administrateur dispose désormais d’un
dashboard complet pour gérer les utilisateurs, les classes et les paiements. Le chapitre
suivant sera consacré au cœur pédagogique de la plateforme.
36
Chapitre 5
Sprint 3 — Espace Formateur et Étudiant
5.1 Introduction
Le troisième sprint construit le cœur pédagogique de la plateforme : les dashboards
formateur et étudiant, le système complet de création de cours multimédia avec dragand-drop, la consultation de cours avec suivi de progression, et les sessions live via Jitsi
Meet.
5.2 5.1 Backlog du Sprint 3
Table 5.1. Backlog du Sprint 3
ID Tâche Assigné SP Label
Dashboards et profils
S3-01 Dashboard Formateur : Layout, statistiques, navigation
Aziz 8 Frontend
S3-02 Dashboard Étudiant : Layout, progression, statistiques
Aziz 8 Frontend
S3-03 Profils : Gestion des profils Formateur
et Étudiant
Aziz 5 Frontend
Gestion des cours
S3-04 CourseCreator : Création de cours
avec modules et leçons
Aziz 13 Frontend
S3-05 API Cours : CRUD complet cours,
modules, leçons
Aziz 13 Backend
S3-06 Upload multimédia : Vidéo, PDF,
Audio avec Multer
Aziz 8 Backend
S3-07 Consultation cours (Étudiant) :
Lecteur vidéo, PDF, progression
Aziz 13 Frontend
37
ID Tâche Assigné SP Label
S3-08 API Progression : Endpoints
/lesson-progress
Aziz 5 Backend
Sessions Live
S3-09 Jitsi Meet : Intégration
@jitsi/react-sdk, planification
Aziz 13 Fullstack
S3-10 Monitoring étudiants : Suivi progression formateur
Aziz 8 Frontend
Total Sprint 3 : 94 SP
5.3 5.2 Spécifications fonctionnelles et diagrammes
de cas d’utilisation
5.3.1 5.2.1 Diagramme de cas d’utilisation global — Sprint 3
Figure 29 : Diagramme de cas d’utilisation global — Sprint 3
Figure 5.1. Diagramme de cas d’utilisation global — Sprint 3
38
5.3.2 5.2.2 Le cas d’utilisation « Créer un cours » (Formateur)
Figure 30 : Diagramme du cas d’utilisation « Créer un cours »
Figure 5.2. Diagramme du cas d’utilisation « Créer un cours »
Table 5.2. Description textuelle « Créer un cours »
Cas d’utilisation Créer un cours multimédia
Acteurs Formateur
Pré-condition Le formateur est authentifié et assigné à un groupe
Post-condition Le cours est créé et prêt à être publié
Scénario principal 1. Le formateur accède au CourseCreator
2. Il crée un cours (titre, description, groupe cible)
3. Il ajoute des modules avec des leçons
4. Pour chaque leçon, il choisit le type (vidéo, PDF, audio,
texte)
5. Il uploade les fichiers multimédia
6. Il réorganise les leçons par drag-and-drop
7. Il publie le cours
Scénario alternatif Le cours peut être sauvegardé en brouillon avant publication
5.4 5.3 Diagrammes de séquence
39
5.4.1 5.3.1 Diagramme de séquence « Créer un cours »
Figure 33 : Diagramme de séquence « Créer un cours »
Figure 5.3. Diagramme de séquence « Créer un cours »
5.5 5.4 Codage et tests
5.5.1 5.4.1 Technologies spécifiques au Sprint 3
— Multimédia : Multer (upload), streaming vidéo, lecteur PDF intégré
— Drag-and-drop : @dnd-kit/core pour la réorganisation des leçons
— Sessions live : @jitsi/react-sdk pour l’intégration Jitsi Meet
40
5.5.2 5.4.2 Interfaces réalisées
Figure 35 : Interface — Dashboard formateur
Figure 5.4. Interface — Dashboard formateur
Figure 36 : Interface — CourseCreator (création de cours multimédia)
Figure 5.5. Interface — CourseCreator
41
Figure 37 : Interface — Consultation de cours (Étudiant)
Figure 5.6. Interface — Consultation de cours (Étudiant)
Figure 38 : Interface — Session live (Jitsi Meet)
Figure 5.7. Interface — Session live (Jitsi Meet)
5.6 Conclusion
Ce troisième sprint a livré le cœur pédagogique de la plateforme. Les formateurs
disposent d’un outil puissant de création de cours multimédia, et les étudiants peuvent
consulter les contenus avec un suivi de progression complet. Le chapitre suivant sera
42
consacré aux évaluations et à l’intelligence artificielle.
43
Chapitre 6
Sprint 4 — Quiz, Évaluations et Intelligence Artificielle
6.1 Introduction
Le quatrième sprint enrichit la plateforme de dimensions évaluatives et d’intelligence
artificielle. Il intègre le système de quiz avec génération par IA depuis des fichiers PDF,
le test de placement linguistique automatisé, le chatbot pédagogique contextuel EduBot
et les recommandations personnalisées.
6.2 6.1 Backlog du Sprint 4
Table 6.1. Backlog du Sprint 4
ID Tâche Assigné SP Label
Quiz et évaluations
S4-01 TrainerQuizManagement : CRUD
quiz, stats, monitoring
Aziz 13 Frontend
S4-02 API Quiz : CRUD questions, soumission, scoring
Aziz 8 Backend
S4-03 Page Quiz (Étudiant) : Interface interactive + timer
Aziz 8 Frontend
Intelligence Artificielle
S4-04 Génération de quiz IA : PDF upload
→ Groq AI → Questions QCM
Khalil 8 Backend
S4-05 Test de placement linguistique : IA
génère 10 questions A1–C2
Khalil 13 Fullstack
S4-06 Chatbot EduBot : SSE streaming,
contexte cours, historique
Khalil 13 Fullstack
S4-07 Recommandations IA : Suggestions
personnalisées basées sur le profil
Khalil 8 Backend
44
ID Tâche Assigné SP Label
Total Sprint 4 : 71 SP
6.3 6.2 Spécifications fonctionnelles et diagrammes
de cas d’utilisation
6.3.1 6.2.1 Diagramme de cas d’utilisation global — Sprint 4
Figure 39 : Diagramme de cas d’utilisation global — Sprint 4
Figure 6.1. Diagramme de cas d’utilisation global — Sprint 4
45
6.3.2 6.2.2 Le cas d’utilisation « Créer un quiz » (Formateur)
Figure 40 : Diagramme du cas d’utilisation « Créer un quiz »
Figure 6.2. Diagramme du cas d’utilisation « Créer un quiz »
Table 6.2. Description textuelle « Créer un quiz »
Cas d’utilisation Créer un quiz d’évaluation
Acteurs Formateur
Pré-condition Le formateur est authentifié et dispose d’au moins un cours
publié
Post-condition Le quiz est créé et prêt à être publié pour les étudiants
Scénario principal 1. Le formateur accède à TrainerQuizManagement
2. Il clique sur « Créer un quiz »
3. Il remplit le titre, la durée, le groupe et le cours associé
4. Il ajoute des questions manuellement (QCM avec options)
5. Il publie le quiz
Scénario alternatif Le formateur peut uploader un PDF et générer les questions
automatiquement via l’IA
46
6.3.3 6.2.3 Le cas d’utilisation « Passer un quiz » (Étudiant)
Figure 41 : Diagramme du cas d’utilisation « Passer un quiz »
Figure 6.3. Diagramme du cas d’utilisation « Passer un quiz »
Table 6.3. Description textuelle « Passer un quiz »
Cas d’utilisation Passer un quiz
Acteurs Étudiant
Pré-condition L’étudiant est inscrit au cours associé et le quiz est publié
Post-condition La tentative est enregistrée avec le score et les réponses
Scénario principal 1. L’étudiant accède à la page Quiz depuis son dashboard
2. Le système affiche les quiz disponibles
3. L’étudiant sélectionne un quiz et lance la tentative
4. Les questions s’affichent une par une avec un timer
5. L’étudiant sélectionne ses réponses et passe à la question
suivante
6. Le système calcule le score et affiche les résultats
Scénario alternatif Si le temps expire, les réponses données sont soumises automatiquement
47
6.3.4 6.2.4 Le cas d’utilisation « Test de placement linguistique
»
Figure 42 : Diagramme du cas d’utilisation « Test de placement linguistique »
Figure 6.4. Diagramme du cas d’utilisation « Test de placement linguistique »
Table 6.4. Description textuelle « Test de placement »
Cas d’utilisation Passer le test de placement linguistique
Acteurs Étudiant (pack langue)
Pré-condition L’étudiant a souscrit à un pack langue et n’a pas encore
passé le test
Post-condition Le niveau linguistique est détecté et l’étudiant est affecté au
groupe correspondant
Scénario principal 1. L’étudiant accède à la page LanguageTest
2. Le système envoie un prompt à Groq AI (LLaMA 3.3)
pour générer des questions
3. L’IA retourne 10 questions à choix multiples (niveaux A1
à C2)
4. L’étudiant répond aux questions avec un timer
5. Le système envoie les réponses à l’IA pour évaluation du
niveau
6. L’étudiant est automatiquement affecté au groupe correspondant
Scénario alternatif Si le niveau n’existe pas, le système le crée automatiquement
48
6.3.5 6.2.5 Le cas d’utilisation « Chatbot IA (EduBot) »
Figure 43 : Diagramme du cas d’utilisation « Chatbot IA (EduBot) »
Figure 6.5. Diagramme du cas d’utilisation « Chatbot IA (EduBot) »
Table 6.5. Description textuelle « Chatbot IA »
Cas d’utilisation Interagir avec le chatbot IA
Acteurs Étudiant
Pré-condition L’étudiant est authentifié et consulte un cours
Post-condition L’étudiant a reçu une réponse contextuelle de l’IA
Scénario principal 1. L’étudiant ouvre le chatbot flottant EduBot
2. Il sélectionne le cours pour lequel il a une question
3. Le système envoie la question à Groq AI avec le contexte
du cours
4. L’IA génère une réponse en streaming (SSE)
5. La réponse s’affiche progressivement dans l’interface
6. L’historique de la conversation est sauvegardé en base de
données
6.4 6.3 Diagrammes de séquence
6.4.1 6.3.1 Diagramme de séquence « Créer un quiz avec IA »
1. Formateur → uploade un fichier PDF dans TrainerQuizManagement
2. Frontend → POST /api/quizzes/generate-from-pdf avec le fichier
49
3. Backend → extrait le texte du PDF avec pdf-parse
4. Backend → envoie le texte à Groq AI (LLaMA 3.3) avec un prompt structuré
5. Groq AI → retourne des questions QCM au format JSON
6. Formateur → révise, modifie si nécessaire et publie le quiz
Figure 44 : Diagramme de séquence « Créer un quiz avec IA »
Figure 6.6. Diagramme de séquence « Créer un quiz avec IA »
50
6.4.2 6.3.2 Diagramme de séquence « Test de placement IA »
Figure 45 : Diagramme de séquence « Test de placement IA »
Figure 6.7. Diagramme de séquence « Test de placement IA »
6.4.3 6.3.3 Diagramme de séquence « Chatbot IA contextuel
»
Figure 46 : Diagramme de séquence « Chatbot IA contextuel »
Figure 6.8. Diagramme de séquence « Chatbot IA contextuel »
51
6.5 6.4 Codage et tests
6.5.1 6.4.1 Technologies spécifiques au Sprint 4
— Intelligence artificielle : Groq SDK avec le modèle LLaMA 3.3-70B-Versatile
— Extraction PDF : pdf-parse (extraction du texte pour le contexte IA)
— Streaming : Server-Sent Events (SSE) pour le chatbot IA
— Timer : Implémentation personnalisée avec hooks React (useEffect + setInterval)
6.5.2 6.4.2 Interfaces réalisées
Figure 47 : Interface — Gestion des quiz (Formateur)
Figure 6.9. Interface — Gestion des quiz (Formateur)
52
Figure 48 : Interface — Page Quiz (Étudiant) avec timer
Figure 6.10. Interface — Page Quiz (Étudiant)
Figure 49 : Interface — Test de placement linguistique (IA)
Figure 6.11. Interface — Test de placement linguistique
53
Figure 50 : Interface — Chatbot IA EduBot (streaming SSE)
Figure 6.12. Interface — Chatbot IA (EduBot)
6.6 Conclusion
Ce quatrième sprint a enrichi la plateforme de dimensions évaluatives et d’intelligence
artificielle majeures. L’intégration de Groq AI (LLaMA 3.3) constitue un différenciateur
majeur par rapport aux solutions existantes. Le chapitre suivant sera consacré à la
messagerie, aux notifications et à la supervision admin.
54
Chapitre 7
Sprint 5 — Messagerie, Notifications
et Supervision Admin
7.1 Introduction
Le cinquième sprint ajoute les canaux de communication et la supervision administrative. La messagerie instantanée via Socket.IO permet aux formateurs et étudiants de
communiquer en temps réel, le système de notifications ciblées informe les utilisateurs
des événements importants, et l’administrateur reçoit des outils de supervision des cours
et des tests de placement.
Remarque
Logique fonctionnelle : Maintenant que les cours, quiz et fonctionnalités IA sont
en place, la communication entre acteurs devient essentielle. L’admin supervise
l’ensemble des contenus publiés.
7.2 7.1 Backlog du Sprint 5
Table 7.1. Backlog du Sprint 5
ID Tâche Assigné SP Label
Messagerie Temps Réel
S5-01 Serveur Socket.IO : Authentification
JWT, rooms
Khalil 5 Backend
S5-02 SocketContext : Provider React,
hooks de connexion
Khalil 3 Frontend
S5-03 Page Messages : Interface masterdetail, messages vocaux
Khalil 8 Frontend
S5-04 API Messagerie : CRUD conversations et messages
Khalil 8 Backend
Notifications
55
ID Tâche Assigné SP Label
S5-05 Notifications Admin : Ciblage (ALL,
STUDENTS, TRAINERS, GROUP,
PACK)
Khalil 5 Frontend
S5-06 API Notifications : CRUD et lecture Khalil 5 Backend
Supervision Admin
S5-07 Supervision des cours : Vue admin
des cours publiés
Khalil 8 Frontend
S5-08 Supervision des tests de placement Khalil 8 Frontend
Total Sprint 5 : 50 SP
7.3 7.2 Spécifications fonctionnelles et diagrammes
de cas d’utilisation
7.3.1 7.2.1 Diagramme de cas d’utilisation global — Sprint 5
Figure 51 : Diagramme de cas d’utilisation global — Sprint 5
Figure 7.1. Diagramme de cas d’utilisation global — Sprint 5
7.4 7.3 Diagrammes de séquence
56
7.4.1 7.3.1 Diagramme de séquence « Chat en temps réel »
1. Étudiant → ouvre la page Messages et sélectionne un formateur
2. Frontend → établit une connexion Socket.IO avec token JWT
3. Backend → authentifie le socket et rejoint la room de la conversation
4. Étudiant → saisit un message et appuie sur Envoyer
5. Frontend → émet l’événement sendMessage via Socket.IO
6. Backend → sauvegarde le message dans PostgreSQL
7. Backend → émet l’événement newMessage au Formateur
Figure 52 : Diagramme de séquence « Chat en temps réel »
Figure 7.2. Diagramme de séquence « Chat en temps réel »
7.5 7.4 Codage et tests
7.5.1 7.4.1 Technologies spécifiques au Sprint 5
— Messagerie : Socket.IO 4.x (serveur et client), rooms par conversation, authentification JWT
— Messages vocaux : Upload audio via Multer, lecture intégrée dans l’interface
— Notifications : Système de ciblage granulaire (ALL, STUDENTS, TRAINERS,
GROUP, PACK)
57
7.5.2 7.4.2 Interfaces réalisées
Figure 53 : Interface — Messagerie temps réel (Socket.IO)
Figure 7.3. Interface — Messagerie temps réel
Figure 54 : Interface — Système de notifications ciblées
Figure 7.4. Interface — Système de notifications
58
7.6 Conclusion
Ce cinquième sprint a complété les canaux de communication de la plateforme
et renforcé la supervision administrative. La messagerie en temps réel et les notifications ciblées enrichissent considérablement l’expérience utilisateur. Le dernier chapitre
sera consacré au module Business Intelligence, à la gamification et à l’environnement
technique global.
59
Chapitre 8
Sprint 6 — Business Intelligence, Gamification et Finalisation
8.1 Introduction
Le sixième et dernier sprint finalise la plateforme avec le module Business Intelligence
pour les statistiques analytiques, un système de gamification motivant, un centre d’aide
interactif, et la présentation de l’environnement technique complet.
8.2 8.1 Backlog du Sprint 6
Table 8.1. Backlog du Sprint 6
ID Tâche Assigné SP Label
Business Intelligence
S6-01 Module BI Admin : KPIs avancés,
Recharts (graphiques)
Khalil 13 Frontend
S6-02 API Stats : Revenus, inscriptions, taux
de complétion
Khalil 8 Backend
Gamification
S6-03 Profil Gamification : XP, 6 niveaux,
badges, classement
Aziz 13 Frontend
S6-04 API Gamification : Attribution XP,
badges, leaderboard
Aziz 13 Backend
S6-05 Leaderboard : Classement global et
par groupe
Aziz 5 Frontend
Centre d’aide et finalisation
S6-06 Centre d’aide : FAQ interactive, coordonnées de contact
Aziz 5 Frontend
S6-07 Optimisations : Performance, sécurité,
tests finaux
Khalil &
Aziz
13 Fullstack
60
ID Tâche Assigné SP Label
Total Sprint 6 : 70 SP
8.3 8.2 Spécifications fonctionnelles et diagrammes
de cas d’utilisation
8.3.1 8.2.1 Diagramme de cas d’utilisation « Gamification »
Figure 55 : Diagramme du cas d’utilisation « Gamification »
Figure 8.1. Diagramme du cas d’utilisation « Gamification »
61
8.3.2 8.2.2 Diagramme de séquence « Attribution d’XP et
badges »
Figure 56 : Diagramme de séquence « Attribution d’XP et badges »
Figure 8.2. Diagramme de séquence « Attribution d’XP et badges »
8.4 8.3 Codage et tests
8.4.1 8.3.1 Business Intelligence
Le module BI propose des indicateurs de performance avancés avec :
— KPIs financiers : Revenus totaux, revenus par mois, taux de conversion des
paiements
— KPIs pédagogiques : Taux de complétion des cours, score moyen des quiz, activité
des étudiants
— KPIs d’inscription : Nouvelles inscriptions par semaine, répartition par pack,
croissance
— Graphiques Recharts : LineChart, BarChart, PieChart, AreaChart avec données
temps réel
62
Figure 57 : Interface — Module Business Intelligence (graphiques Recharts)
Figure 8.3. Interface — Module Business Intelligence
8.4.2 8.3.2 Système de gamification
Le système de gamification comprend :
— Points d’expérience (XP) : Attribués pour chaque action (leçon complétée, quiz
réussi, connexion quotidienne, message envoyé, etc.)
— 6 niveaux de progression : Débutant, Apprenti, Intermédiaire, Avancé, Expert,
Maître
— 16 badges : Critères variés (première connexion, 10 leçons, score parfait, série de 7
jours, etc.)
— Classement (Leaderboard) : Vue globale et par groupe avec filtres temporels
— Séries d’activité : Suivi de la régularité des étudiants
63
Figure 58 : Interface — Profil de gamification et classement
Figure 8.4. Interface — Gamification et classement
8.4.3 8.3.3 Centre d’aide
Interface d’assistance avec FAQ interactive organisée par catégories (Inscription,
Cours, Paiement, Technique), recherche instantanée, coordonnées de contact et icône
d’aide flottante (SupportHelper) sur les pages publiques.
Figure 59 : Interface — Centre d’aide et FAQ interactive
Figure 8.5. Interface — Centre d’aide et FAQ
64
8.5 8.4 Environnement de développement
8.5.1 8.4.1 Environnement matériel
Table 8.2. Description des machines de développement
Ordinateur Propriétaire Processeur RAM Stockage OS
HP Pavilion Ahmed
Khalil
LOUKIL
Intel Core i7 16 Go 512 Go SSD Windows
11
Lenovo Mohamed
Aziz
MASRI
Intel Core i5 8 Go 1 To HDD Windows
11
8.5.2 8.4.2 Environnement logiciel
Table 8.3. Environnement logiciel de développement
Outil Utilisation
Visual Studio Code Éditeur de code principal (extensions : ESLint, Prettier,
Prisma, TypeScript)
Git / GitHub Gestion de versions et collaboration
Postman Tests des API REST
Prisma Studio Administration et visualisation de la base de données
StarUML Modélisation UML (cas d’utilisation, séquence, classe)
Google Docs Rédaction collaborative du rapport
Discord / Google
Meet
Communication d’équipe
Trello Gestion de projet Agile/SCRUM
65
Figure 60 : Schéma de la base de données (Prisma Studio)
Figure 8.6. Schéma de la base de données (Prisma)
8.6 8.5 Technologies et outils utilisés
66
8.6.1 8.5.1 Technologies Frontend
Table 8.4. Technologies Frontend
Technologie Version Description
React 19 Bibliothèque JavaScript pour construire des interfaces utilisateur interactives
TypeScript 5.x Sur-ensemble typé de JavaScript, améliore la
maintenabilité et la robustesse du code
Vite 6.x Outil de build nouvelle génération, offrant un
temps de démarrage quasi-instantané
Tailwind CSS 4.x Framework CSS utilitaire permettant un design
rapide et responsive
Framer Motion 12.x Bibliothèque d’animations déclaratives pour
React
React Router
DOM
7.x Gestion du routage côté client (SPA)
Axios 1.x Client HTTP pour les requêtes API REST
Socket.IO Client 4.x Client WebSocket pour la communication temps
réel
Recharts 2.x Bibliothèque de graphiques React pour le module
Business Intelligence
Lucide React 0.x Bibliothèque d’icônes SVG légères et personnalisables
@dnd-kit 6.x Bibliothèque de drag-and-drop accessible pour
React
@jitsi/react-sdk 1.x SDK React pour l’intégration de Jitsi Meet
67
8.6.2 8.5.2 Technologies Backend
Table 8.5. Technologies Backend
Technologie Version Description
Node.js 20+ Environnement d’exécution JavaScript côté serveur
Express.js 4.x Framework web minimaliste pour Node.js
TypeScript 5.x Typage statique pour le code serveur
Prisma 7.x ORM nouvelle génération avec schéma déclaratif
et migrations automatisées
PostgreSQL 16+ Système de gestion de base de données relationnelle robuste et performant
Socket.IO 4.x Serveur WebSocket pour la communication bidirectionnelle temps réel
JSON Web
Token
9.x Standard pour l’authentification sans état (stateless)
bcrypt 5.x Bibliothèque de hashage sécurisé des mots de
passe
Multer 1.x Middleware pour le traitement des uploads de
fichiers (multipart/form-data)
Nodemailer 6.x Module d’envoi d’emails (vérification, notifications)
Stripe 17.x SDK de paiement en ligne sécurisé
Helmet 8.x Middleware de sécurité pour les en-têtes HTTP
CORS 2.x Middleware de gestion des requêtes cross-origin
68
8.6.3 8.5.3 Intelligence Artificielle
Table 8.6. Technologies Intelligence Artificielle
Technologie Description
Groq SDK Client pour accéder aux modèles d’IA Groq (inférence
ultra-rapide, < 500ms de latence)
LLaMA
3.3-70B-Versatile
Modèle de langage utilisé pour la génération des tests
de placement, la génération de quiz, le chatbot pédagogique et les recommandations personnalisées
pdf-parse Extraction de texte des fichiers PDF pour le contexte
IA (quiz et chatbot)
8.6.4 8.5.4 Statistiques du projet
Table 8.7. Statistiques finales du projet
Métrique Valeur
Lignes de code Frontend ∼25 000 lignes
(TypeScript/TSX)
Lignes de code Backend ∼7 800 lignes (TypeScript)
Total lignes de code ∼32 800 lignes
Composants React 33 composants réutilisables
Pages 36 pages
Controllers Express 17 controllers
Routes API 17 fichiers de routes
Modèles Prisma 28 modèles
Fonctionnalités IA 5 (Chatbot, Quiz IA, Test
placement IA,
Recommandations,
Extraction PDF)
Dépendances Frontend 17 packages
Dépendances Backend 16 packages
8.7 Conclusion
Ce dernier chapitre a abouti à la version complète et finalisée de la plateforme EDU
PLUS Academy. Le système de gamification ajoute une dimension motivationnelle qui
69
distingue la plateforme des solutions existantes. L’environnement technique moderne,
basé sur des technologies de pointe (React 19, TypeScript, Prisma 7, Groq AI), garantit
une application performante, maintenable et évolutive.
70
Conclusion générale
Dans le cadre de notre projet de fin d’études réalisé au sein de Smart Tech Mahdia,
nous avons conçu et développé EDU PLUS Academy, une plateforme web e-learning
complète destinée au marché éducatif tunisien.
Ce rapport a détaillé l’ensemble des étapes de la réalisation de ce projet, en suivant
la méthodologie SCRUM avec une organisation par fonctionnalité :
— Le premier chapitre a posé le cadre général du projet, identifié la problématique
du marché éducatif tunisien et justifié la pertinence de notre solution face aux limites
des plateformes existantes.
— Le deuxième chapitre (Sprint 0) a permis de définir les besoins fonctionnels et non
fonctionnels, concevoir l’architecture technique trois-tiers et planifier le découpage
en sprints avec un backlog total de 529 Story Points répartis sur 6 sprints.
— Le troisième chapitre (Sprint 1) a livré l’espace visiteur et l’authentification :
landing page, système d’inscription multi-étapes avec vérification par email, authentification sécurisée par JWT et gestion de packs d’apprentissage.
— Le quatrième chapitre (Sprint 2) a construit l’espace administrateur de base et
le flux d’inscription/paiement : dashboard admin, gestion CRUD des utilisateurs,
ClassManagement avec vue hiérarchique, et système de paiement double (Stripe et
RIB).
— Le cinquième chapitre (Sprint 3) a livré le cœur pédagogique : dashboards
formateur et étudiant, système complet de création de cours multimédia avec dragand-drop, consultation de cours avec suivi de progression et sessions live via Jitsi
Meet.
— Le sixième chapitre (Sprint 4) a enrichi la plateforme de dimensions évaluatives et
d’intelligence artificielle : quiz avec génération IA depuis PDF (Groq / LLaMA 3.3),
test de placement linguistique IA, chatbot pédagogique contextuel EduBot avec
streaming SSE et recommandations personnalisées.
— Le septième chapitre (Sprint 5) a ajouté les canaux de communication : messagerie
en temps réel via Socket.IO avec messages vocaux, notifications ciblées (ALL,
STUDENTS, TRAINERS, GROUP, PACK) et supervision admin des cours et tests.
— Le huitième chapitre (Sprint 6) a finalisé la plateforme avec un module Business
Intelligence (KPIs, graphiques Recharts), un système de gamification motivant
(XP, 6 niveaux, 16 badges, classement), un centre d’aide avec FAQ interactive et a
présenté l’environnement technique totalisant plus de 32 800 lignes de code.
71
Ce stage a été pour nous une expérience extrêmement enrichissante, tant sur le plan
technique que professionnel. Il nous a permis de :
— Maîtriser le développement full-stack avec des technologies de pointe (React 19,
TypeScript, Prisma 7)
— Intégrer l’intelligence artificielle dans une application web de production (5 fonctionnalités IA)
— Pratiquer la méthodologie Agile SCRUM dans un contexte professionnel réel
— Implémenter la communication en temps réel avec WebSocket (Socket.IO)
— Renforcer notre capacité à travailler en binôme et à gérer un projet complexe de
bout en bout
Perspectives
Comme perspectives d’amélioration et d’évolution, nous proposons :
1. Application mobile : Développer une version mobile native (React Native) pour
un accès encore plus flexible.
2. Analyse IA avancée : Exploiter les données de gamification pour générer des
parcours d’apprentissage adaptatifs.
3. Multi-tenant : Adapter la plateforme pour servir plusieurs établissements éducatifs
de manière indépendante.
4. Forum de discussion : Ajouter un espace d’échange communautaire entre étudiants
d’un même groupe.
5. Gamification avancée : Étendre le système avec des défis hebdomadaires, des
récompenses saisonnières et des compétitions inter-groupes.
6. Certificats numériques : Délivrer des attestations de complétion vérifiables pour
les cours terminés.
7. Internationalisation : Supporter l’arabe et d’autres langues dans l’interface utilisateur.
72
Bibliographie / Webographie
1. Documentation officielle de React. Disponible sur : https://react.dev/ [Consulté
en 2025].
2. Documentation officielle de TypeScript. Disponible sur : https://www.typescriptlang.
org/docs/ [Consulté en 2025].
3. Documentation officielle de Vite. Disponible sur : https://vite.dev/guide/ [Consulté
en 2025].
4. Documentation officielle de Tailwind CSS. Disponible sur : https://tailwindcss.
com/docs [Consulté en 2025].
5. Documentation officielle de Prisma ORM. Disponible sur : https://www.prisma.
io/docs [Consulté en 2025].
6. Documentation officielle d’Express.js. Disponible sur : https://expressjs.com/
[Consulté en 2025].
7. Documentation officielle de Socket.IO. Disponible sur : https://socket.io/docs/
[Consulté en 2025].
8. Documentation officielle de PostgreSQL. Disponible sur : https://www.postgresql.
org/docs/ [Consulté en 2025].
9. Documentation de Groq AI. Disponible sur : https://console.groq.com/docs
[Consulté en 2025].
10. Documentation de Jitsi Meet. Disponible sur : https://jitsi.github.io/handbook/
[Consulté en 2025].
11. Documentation officielle de Stripe. Disponible sur : https://docs.stripe.com/
[Consulté en 2025].
12. Documentation de Framer Motion. Disponible sur : https://motion.dev/ [Consulté
en 2025].
13. Documentation officielle de Node.js. Disponible sur : https://nodejs.org/docs/
[Consulté en 2025].
14. Documentation de JSON Web Tokens. Disponible sur : https://jwt.io/introduction
[Consulté en 2025].
15. Documentation de Recharts. Disponible sur : https://recharts.org/en-US/api
[Consulté en 2025].
16. Documentation de Multer. Disponible sur : https://github.com/expressjs/multer
[Consulté en 2025].
73
17. Documentation de Nodemailer. Disponible sur : https://nodemailer.com/ [Consulté
en 2025].
18. Documentation de Lucide Icons. Disponible sur : https://lucide.dev/guide/
[Consulté en 2025].
19. K. Schwaber et J. Sutherland, « The Scrum Guide », Scrum.org, 2020. Disponible
sur : https://scrumguides.org/ [Consulté en 2025].
20. « UML 2.5.1 Specification », Object Management Group (OMG), 2017. Disponible
sur : https://www.omg.org/spec/UML/ [Consulté en 2025].
21. Meta AI, « LLaMA : Open and Efficient Foundation Language Models », 2023.
Disponible sur : https://ai.meta.com/llama/ [Consulté en 2025].
22. Neon, « Serverless Postgres — Neon Documentation », 2024. Disponible sur : https:
//neon.tech/docs [Consulté en 2025].
74