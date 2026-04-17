# Guide des Métriques et Calculs : Dashboard BI & Élève

Ce document explique en détail comment chaque indicateur (KPI) est calculé sur la plateforme EduPlus Academy (version 1.2).

## 📊 Dashboard Business Intelligence (Admin)

### 1. Section Pédagogique
- **Score Moyen Tests** : Moyenne arithmétique de tous les scores (en %) stockés dans la table `LanguageTestResult`.
- **Taux d'Engagement** : `(Nombre d'élèves avec au moins un abonnement actif ou payé / Nombre total d'élèves) * 100`.
- **Inscriptions / Étudiant** : `Nombre total d'inscriptions à des cours / Nombre total d'élèves`.

### 2. Comportement des Étudiants
- **Taux de Vérification** : `(Nombre d'élèves vérifiés et dont le paiement est validé / Nombre total d'élèves) * 100`.
- **Replay Rate (Sessions Live)** : `(Sessions terminées possédant un lien d'enregistrement / Nombre total de sessions terminées) * 100`.

### 3. KPIs Financiers
- **Revenu Total** : Somme de tous les prix d'abonnements enregistrés dans le système.
- **Active Revenue** : Somme des prix pour les abonnements avec le statut `ACTIVE`.
- **Paid Revenue** : Somme des prix pour les abonnements avec le statut `PAID`.
- **Pending Revenue** : Somme des prix pour les abonnements avec le statut `PENDING`.
- **Répartition Packs Group/Individuel** : Pourcentages basés sur le type d'abonnement sélectionné.

---

## 👨‍🎓 Dashboard de Progression (Élève)

### 1. Progression des Cours
- **% de Progression du Cours** : `(Nombre de leçons marquées comme terminées dans ce cours / Nombre total de leçons du cours) * 100`.
- **Leçons Complétées** : Compte total des entrées dans la table `LessonProgress` liées à l'utilisateur.

### 2. Résultats des Tests de Placement
Les tests sont notés sur 100%. Le niveau assigné suit cette logique CEFR :
- **>= 95%** : C2 (Maîtrise)
- **>= 80%** : C1 (Avancé)
- **>= 65%** : B2 (Intermédiaire Supérieur)
- **>= 50%** : B1 (Intermédiaire)
- **>= 30%** : A2 (Élémentaire)
- **< 30%** : A1 (Débutant)

---

## 🛠️ Notes Techniques
- **Arrondi** : La plupart des pourcentages sont arrondis à l'entier le plus proche via `Math.round()` pour une meilleure lisibilité.
- **Rafraîchissement** : Les données du Dashboard BI sont rafraîchies à chaque changement de filtre (Date, Niveau) ou rechargement de page.
- **Données Réelles** : Tous les calculs utilisent les données réelles stockées en base de données (Prisma/PostgreSQL).
