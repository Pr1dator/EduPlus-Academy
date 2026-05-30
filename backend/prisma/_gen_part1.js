// Appends sections 7-9 to seed.ts (courses, enrollments, lesson progress).
const fs = require('fs');
const path = require('path');
const target = path.join(__dirname, 'seed.ts');

const chunk = `

    // ═══════════════════════════════════════════════
    // 7. COURSES — 5 rich Bac SE courses (Tunisian curriculum)
    // ═══════════════════════════════════════════════
    console.log('📖 Seeding courses...');

    type LessonDef = { title: string; type: LessonType; content?: string; url?: string; order: number };
    type ModuleDef = { title: string; order: number; lessons: LessonDef[] };
    type CourseDef = {
        title: string; description: string; thumbnailUrl: string;
        authorId: number; subject?: string; language?: string; languageLevel?: LanguageLevel;
        type: CourseType; packId: number; groupId: number; levelId: number;
        modules: ModuleDef[];
    };

    const courseDefs: CourseDef[] = [
        // ===== 1. MATHÉMATIQUES — Suites & Limites =====
        {
            title: 'Suites numériques et Limites — Bac SE',
            description: 'Chapitre fondamental du programme officiel tunisien : suites arithmétiques, géométriques, monotonie, convergence et calcul de limites. Préparation intensive pour le Bac.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&q=80',
            authorId: trAhmed.id, subject: 'Mathématiques', type: CourseType.CLASS,
            packId: 301, groupId: grpMath.id, levelId: lvBac.id,
            modules: [
                {
                    title: 'Module 1 — Introduction aux suites', order: 1,
                    lessons: [
                        { title: "Définition d'une suite numérique", type: LessonType.TEXT, order: 1,
                          content: "Une suite numérique (u_n) est une fonction définie sur N (ou une partie de N) à valeurs dans R. Le nombre u_n est appelé terme général de la suite. On distingue deux modes principaux de définition : (1) la définition explicite où u_n = f(n) avec f une fonction connue ; par exemple u_n = 2n+3 donne u_0=3, u_1=5, u_2=7. (2) la définition par récurrence où l'on donne u_0 (ou u_1) et une relation u_(n+1) = g(u_n) ; par exemple u_0=1 et u_(n+1)=u_n+2 donne 1, 3, 5, 7, ... Au programme du Bac SE tunisien : monotonie (u_(n+1)-u_n positif ou négatif), majoration/minoration, et convergence. Exemple concret : la suite (u_n) définie par u_n = 1/n pour n>=1 est strictement décroissante et converge vers 0 quand n tend vers l'infini." },
                        { title: 'Vidéo : Suites arithmétiques expliquées', type: LessonType.VIDEO, order: 2,
                          url: 'https://www.youtube.com/embed/tdSF1OUOOvE',
                          content: "Une suite (u_n) est arithmétique de raison r si u_(n+1) = u_n + r pour tout n. Formule explicite : u_n = u_0 + n*r. Somme : S_n = (n+1)(u_0+u_n)/2." },
                        { title: 'Fiche PDF — Suites géométriques', type: LessonType.PDF, order: 3,
                          url: 'https://www.devoir.tn/pluginfile.php/45123/mod_resource/content/1/suites-geometriques-bac.pdf',
                          content: "Une suite (v_n) est géométrique de raison q si v_(n+1) = q*v_n. Formule : v_n = v_0*q^n. Somme : S_n = v_0*(1-q^(n+1))/(1-q) si q different de 1." },
                    ],
                },
                {
                    title: 'Module 2 — Limites et convergence', order: 2,
                    lessons: [
                        { title: 'Notion de limite — cas finis et infinis', type: LessonType.TEXT, order: 1,
                          content: "Limite finie : on dit que (u_n) converge vers L dans R si pour tout epsilon > 0, il existe un rang N tel que pour tout n >= N, |u_n - L| < epsilon. Notation : lim u_n = L. Limite infinie : (u_n) tend vers +infini si pour tout A > 0, il existe N tel que n >= N implique u_n > A. Exemples du Bac TN : lim (1/n) = 0 ; lim n^2 = +infini ; lim (1+1/n)^n = e ~ 2.718. Théorème d'encadrement (gendarmes) : si v_n <= u_n <= w_n et lim v_n = lim w_n = L, alors lim u_n = L." },
                        { title: 'Vidéo — Opérations sur les limites', type: LessonType.VIDEO, order: 2,
                          url: 'https://www.youtube.com/embed/QFGfQGmqM0o',
                          content: "Théorèmes : lim(u_n+v_n) = lim u_n + lim v_n (sauf formes indéterminées infini-infini). Quotient, produit, formes indéterminées 0/0, infini/infini." },
                        { title: 'Schéma : Tableau des formes indéterminées', type: LessonType.IMAGE, order: 3,
                          url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80',
                          content: "Les 4 formes indéterminées classiques : infini-infini, 0*infini, 0/0, infini/infini. Stratégie : factoriser le terme dominant." },
                    ],
                },
                {
                    title: 'Module 3 — Suites particulières (Bac)', order: 3,
                    lessons: [
                        { title: 'Suites récurrentes et points fixes', type: LessonType.TEXT, order: 1,
                          content: "Une suite définie par u_(n+1)=f(u_n) converge éventuellement vers un point fixe L vérifiant f(L)=L. Méthode du Bac TN : (1) montrer que f est continue, (2) montrer (u_n) bornée, (3) montrer (u_n) monotone, (4) en déduire convergence par théorème de la limite monotone, (5) trouver L en résolvant f(L)=L. Exemple Bac 2023 : u_0=2, u_(n+1)=racine(u_n+6). Point fixe : L = racine(L+6) donne L^2-L-6=0 donne L=3." },
                        { title: 'Exercice corrigé — Sujet Bac 2023', type: LessonType.PDF, order: 2,
                          url: 'https://www.devoir.tn/pluginfile.php/45200/mod_resource/content/1/bac-math-2023.pdf',
                          content: "Sujet officiel du Bac SE Tunisien session 2023. Exercice 3 : étude d'une suite récurrente. Barème et corrigé détaillé." },
                    ],
                },
            ],
        },
        // ===== 2. PHYSIQUE-CHIMIE — Mécanique =====
        {
            title: 'Mécanique du Point — Mouvements et Forces',
            description: 'Programme officiel TN : cinématique, lois de Newton, mouvements rectilignes uniformément variés, oscillateur harmonique. Indispensable pour le Bac SE.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1614935151651-0bea6508db6b?w=800&q=80',
            authorId: trMehdi.id, subject: 'Physique-Chimie', type: CourseType.CLASS,
            packId: 302, groupId: grpPC.id, levelId: lvBac.id,
            modules: [
                {
                    title: 'Module 1 — Cinématique du point', order: 1,
                    lessons: [
                        { title: 'Vecteur position, vitesse, accélération', type: LessonType.TEXT, order: 1,
                          content: "Le mouvement d'un point M est décrit dans un repère (O,i,j,k). Vecteur position : OM = x*i + y*j + z*k. Vecteur vitesse : v = dOM/dt = (dx/dt)i + (dy/dt)j + (dz/dt)k. Vecteur accélération : a = dv/dt. Exemple Bac TN : un mobile a x(t)=3t^2-2t+1. Alors v(t)=6t-2 et a(t)=6 m/s^2 (mouvement uniformément accéléré). Cas particulier : MRU (mouvement rectiligne uniforme) si v=constante ; MRUV si a=constante." },
                        { title: 'Vidéo — Lois de Newton illustrées', type: LessonType.VIDEO, order: 2,
                          url: 'https://www.youtube.com/embed/kKKM8Y-u7ds',
                          content: "1ere loi (inertie), 2eme loi (somme F = m*a), 3eme loi (action-réaction). Applications au Bac." },
                        { title: 'Fiche TP — Étude du mouvement parabolique', type: LessonType.PDF, order: 3,
                          url: 'https://www.devoir.tn/pluginfile.php/45301/mod_resource/content/1/tp-parabolique.pdf',
                          content: "TP officiel : projectile lancé avec v0 et angle alpha. Équations horaires, portée maximale, flèche." },
                    ],
                },
                {
                    title: 'Module 2 — Dynamique', order: 2,
                    lessons: [
                        { title: 'Application des lois de Newton', type: LessonType.TEXT, order: 1,
                          content: "Méthode systématique au Bac TN : (1) Définir le système étudié, (2) Choisir un référentiel galiléen, (3) Faire le bilan des forces extérieures (poids P=mg, réaction R, tension T, frottement f, etc.), (4) Appliquer la 2eme loi : somme F = m*a, (5) Projeter sur les axes et résoudre. Exemple : un solide de masse m=2 kg sur un plan incliné d'angle alpha=30 deg sans frottement. Accélération : a = g*sin(alpha) = 9.81*0.5 = 4.9 m/s^2." },
                        { title: 'Schéma — Diagramme des forces', type: LessonType.IMAGE, order: 2,
                          url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
                          content: "Représentation vectorielle des forces sur un solide en mouvement." },
                        { title: 'Sujet Bac 2024 — Mécanique', type: LessonType.PDF, order: 3,
                          url: 'https://www.devoir.tn/pluginfile.php/45302/mod_resource/content/1/bac-pc-2024.pdf',
                          content: "Sujet officiel session principale 2024. Exercice 2 : pendule simple. Barème 9 points." },
                    ],
                },
                {
                    title: 'Module 3 — Oscillateur harmonique', order: 3,
                    lessons: [
                        { title: 'Pendule élastique horizontal', type: LessonType.TEXT, order: 1,
                          content: "Équation différentielle : x_doubledot + omega0^2 * x = 0, avec omega0 = racine(k/m). Solution : x(t) = X_m * cos(omega0*t + phi). Période propre : T0 = 2*pi*racine(m/k). Énergie mécanique conservative : E_m = (1/2)*m*v^2 + (1/2)*k*x^2 = (1/2)*k*X_m^2 = constante. Application Bac : un ressort de raideur k=40 N/m avec masse m=100 g donne T0 = 2*pi*racine(0.1/40) ~ 0.314 s." },
                        { title: 'Vidéo — Oscillations mécaniques', type: LessonType.VIDEO, order: 2,
                          url: 'https://www.youtube.com/embed/9fT9LB_PqUk',
                          content: "Démonstration expérimentale : ressort, pendule, oscillations amorties." },
                    ],
                },
            ],
        },
        // ===== 3. SVT — Génétique =====
        {
            title: 'Génétique Mendélienne et Brassage',
            description: 'Lois de Mendel, brassage génétique inter et intra-chromosomique, application au programme du Bac SE tunisien (génétique humaine, hérédité liée au sexe).',
            thumbnailUrl: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&q=80',
            authorId: trSalma.id, subject: 'SVT', type: CourseType.CLASS,
            packId: 303, groupId: grpSVT.id, levelId: lvBac.id,
            modules: [
                {
                    title: 'Module 1 — Lois de Mendel', order: 1,
                    lessons: [
                        { title: 'Première et deuxième loi de Mendel', type: LessonType.TEXT, order: 1,
                          content: "Première loi (uniformité de la F1) : le croisement de deux parents de race pure différant par un caractère donne une F1 homogène. Deuxième loi (ségrégation indépendante) : en F2, on obtient une ségrégation des caractères selon des proportions précises (3/4 dominant, 1/4 récessif pour un gène ; 9/3/3/1 pour deux gènes indépendants). Exemple Bac TN : croisement pois jaunes lisses (JJLL) x pois verts ridés (jjll). F1 : 100% jaunes lisses (JjLl). F2 : 9/16 J-L-, 3/16 J-ll, 3/16 jjL-, 1/16 jjll. Vérifier l'indépendance par le test de chi-carré." },
                        { title: 'Schéma — Échiquier de croisement', type: LessonType.IMAGE, order: 2,
                          url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80',
                          content: "Échiquier de Punnett montrant les proportions phénotypiques en F2." },
                        { title: 'Vidéo — Mendel et les pois', type: LessonType.VIDEO, order: 3,
                          url: 'https://www.youtube.com/embed/Mehz7tCxjSE',
                          content: "Histoire des expériences de Mendel et démonstration moderne." },
                    ],
                },
                {
                    title: 'Module 2 — Brassage chromosomique', order: 2,
                    lessons: [
                        { title: 'Méiose et brassage', type: LessonType.TEXT, order: 1,
                          content: "La méiose est une division cellulaire qui produit 4 cellules haploides à partir d'une cellule diploide. Elle comprend 2 divisions successives. Le brassage interchromosomique se produit en métaphase I (orientation aléatoire des paires de chromosomes homologues) et donne 2^n combinaisons (n=23 chez l'humain, soit ~8 millions). Le brassage intrachromosomique se fait par crossing-over en prophase I, créant des chromatides recombinées. Au Bac TN : savoir interpréter un test-cross et calculer la distance génétique en centimorgans (cM = % recombinants)." },
                        { title: 'Cours PDF — Brassage et recombinaison', type: LessonType.PDF, order: 2,
                          url: 'https://www.devoir.tn/pluginfile.php/45401/mod_resource/content/1/brassage-bac.pdf',
                          content: "Cours complet sur le brassage avec exercices type Bac." },
                    ],
                },
                {
                    title: 'Module 3 — Génétique humaine', order: 3,
                    lessons: [
                        { title: 'Hérédité liée au sexe', type: LessonType.TEXT, order: 1,
                          content: "Les gènes portés par X (gonosome) ont une hérédité particulière. Exemples au Bac TN : daltonisme et hémophilie (récessifs liés à X). Une mère vectrice (Xa X) et un père sain (XY) donnent : filles 1/2 vectrices 1/2 saines ; garçons 1/2 atteints 1/2 sains. Construire et interpréter un arbre généalogique : transmission père-fils impossible pour gènes liés à X, sauts de générations possibles." },
                        { title: 'Vidéo — Structure de l\\'ADN', type: LessonType.VIDEO, order: 2,
                          url: 'https://www.youtube.com/embed/zwibgNGe4aY',
                          content: "Animation 3D de la double hélice et de la réplication." },
                    ],
                },
            ],
        },
        // ===== 4. PHILOSOPHIE — Conscience =====
        {
            title: 'La Conscience et l\\'Inconscient',
            description: 'Cours de philosophie pour le Bac SE : étude de la conscience cartésienne, découverte freudienne de l\\'inconscient, et méthodologie de la dissertation philosophique.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14?w=800&q=80',
            authorId: trKarim.id, subject: 'Philosophie', type: CourseType.CLASS,
            packId: 305, groupId: grpPhilo.id, levelId: lvBac.id,
            modules: [
                {
                    title: 'Module 1 — La conscience selon Descartes', order: 1,
                    lessons: [
                        { title: 'Le cogito cartésien', type: LessonType.TEXT, order: 1,
                          content: "Descartes (1596-1650), dans les Méditations métaphysiques, cherche une vérité indubitable. Le doute hyperbolique conduit au cogito : « Je pense, donc je suis » (Cogito ergo sum). C'est la première certitude : je ne peux pas douter que je doute. La conscience est ainsi définie comme présence à soi : la pensée se saisit immédiatement elle-même. Toute pensée est conscience. Conséquence : l'âme est mieux connue que le corps. Cette philosophie de la conscience comme transparence sera contestée par Freud au XXe siècle." },
                        { title: 'Dissertation type — Sujet 2022', type: LessonType.PDF, order: 2,
                          url: 'https://www.devoir.tn/pluginfile.php/45501/mod_resource/content/1/philo-bac-2022.pdf',
                          content: "Sujet : « La conscience suffit-elle à se connaître soi-même ? » Plan détaillé et corrigé du jury." },
                    ],
                },
                {
                    title: 'Module 2 — Freud et l\\'inconscient', order: 2,
                    lessons: [
                        { title: 'L\\'hypothèse de l\\'inconscient', type: LessonType.TEXT, order: 1,
                          content: "Freud (1856-1939) renverse la thèse cartésienne : la conscience n'est que la partie émergée de l'iceberg psychique. L'inconscient désigne l'ensemble des contenus psychiques (désirs, souvenirs refoulés, traumatismes) inaccessibles à la conscience mais agissants. Trois preuves de l'inconscient : (1) actes manqués (lapsus, oublis), (2) rêves (réalisation déguisée du désir), (3) symptômes névrotiques. Topique : Ça (pulsions), Moi (réalité), Surmoi (interdits moraux). Critique de Sartre : l'inconscient est une « mauvaise foi » qui dédouane l'individu de sa responsabilité." },
                        { title: 'Vidéo — Freud expliqué', type: LessonType.VIDEO, order: 2,
                          url: 'https://www.youtube.com/embed/bMAfjwxnL00',
                          content: "Présentation pédagogique de la psychanalyse freudienne." },
                    ],
                },
                {
                    title: 'Module 3 — Méthodologie dissertation', order: 3,
                    lessons: [
                        { title: 'Comment réussir sa dissertation au Bac', type: LessonType.TEXT, order: 1,
                          content: "Étapes essentielles : (1) Analyser le sujet (mots-clés, présupposés, problème). (2) Problématiser : transformer la question en problème philosophique avec tension. (3) Élaborer un plan dialectique : Thèse / Antithèse / Synthèse. (4) Introduction : amorce, énoncé du sujet, problématique, annonce du plan. (5) Développement : 3 parties, chacune avec argument, exemple, transition. (6) Conclusion : bilan, réponse, ouverture. Au Bac TN : 4h pour rédiger, soigner la calligraphie et la grammaire (-2 points pour fautes graves)." },
                        { title: 'Plan type — Schéma', type: LessonType.IMAGE, order: 2,
                          url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
                          content: "Carte mentale du plan dialectique en philosophie." },
                    ],
                },
            ],
        },
        // ===== 5. ANGLAIS — Bac English =====
        {
            title: 'Academic English for Tunisian Bac',
            description: 'Comprehensive English B2 course tailored for Tunisian Bac students: reading comprehension strategies, essay writing, and listening practice with past Bac papers.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&q=80',
            authorId: trSarah.id, language: 'English', languageLevel: LanguageLevel.B2, type: CourseType.LANGUAGE,
            packId: 400, groupId: grpEng.id, levelId: lvAngB2.id,
            modules: [
                {
                    title: 'Module 1 — Reading comprehension', order: 1,
                    lessons: [
                        { title: 'Strategies for the Bac reading section', type: LessonType.TEXT, order: 1,
                          content: "The Tunisian Bac English exam has 3 reading texts (~250 words each) followed by comprehension questions, vocabulary, and reference questions. Strategies: (1) Skim first to grasp the main idea (1 minute per text). (2) Underline transition words (however, moreover, therefore) to map argument flow. (3) For 'true/false/justify' questions, copy the exact line from the text. (4) For pronoun reference (e.g., 'What does THEY in line 7 refer to?'), check the previous noun phrase. (5) Manage time: 30 minutes total for reading section. Common Bac themes: technology and society, climate change, education in Tunisia, immigration." },
                        { title: 'Sample Bac paper 2024', type: LessonType.PDF, order: 2,
                          url: 'https://www.devoir.tn/pluginfile.php/45601/mod_resource/content/1/english-bac-2024.pdf',
                          content: "Official 2024 Bac English exam paper with answer key." },
                    ],
                },
                {
                    title: 'Module 2 — Writing essays', order: 2,
                    lessons: [
                        { title: 'Structuring a 200-word essay', type: LessonType.TEXT, order: 1,
                          content: "The Bac writing task requires a 200-250 word essay or letter. Standard 4-paragraph structure: (1) Introduction (~30 words): hook + thesis statement. (2) Body paragraph 1 (~70 words): topic sentence + 2 supporting examples. (3) Body paragraph 2 (~70 words): contrasting viewpoint or second argument. (4) Conclusion (~30 words): restate thesis + final thought. Use linking words: firstly, in addition, on the other hand, in conclusion. Vary sentence structure. Avoid French interferences (e.g., 'I am agree' should be 'I agree')." },
                        { title: 'Essay structure diagram', type: LessonType.IMAGE, order: 2,
                          url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
                          content: "Visual blueprint of a high-scoring Bac English essay." },
                    ],
                },
                {
                    title: 'Module 3 — Listening practice', order: 3,
                    lessons: [
                        { title: 'Bac listening — sample audio', type: LessonType.VIDEO, order: 1,
                          url: 'https://www.youtube.com/embed/AhEDpbIaeAk',
                          content: "Practice listening exercise with Tunisian Bac-style questions." },
                    ],
                },
            ],
        },
    ];

    const courses: any[] = [];
    for (const c of courseDefs) {
        const created = await prisma.course.create({
            data: {
                title: c.title, description: c.description, thumbnailUrl: c.thumbnailUrl,
                authorId: c.authorId, levelId: c.levelId, packId: c.packId, type: c.type,
                published: true, subject: c.subject, language: c.language, languageLevel: c.languageLevel,
                category: c.subject || c.language || null,
                groups: { connect: [{ id: c.groupId }] },
                modules: {
                    create: c.modules.map(m => ({
                        title: m.title, order: m.order,
                        lessons: { create: m.lessons.map(l => ({ title: l.title, type: l.type, content: l.content || null, url: l.url || null, order: l.order })) },
                    })),
                },
            },
            include: { modules: { include: { lessons: true } } },
        });
        courses.push(created);
    }
    console.log(\`  ✓ \${courses.length} cours créés (avec modules + leçons)\`);

    const cMath = courses[0], cPC = courses[1], cSVT = courses[2], cPhilo = courses[3], cEng = courses[4];

    // ═══════════════════════════════════════════════
    // 8. ENROLLMENTS — All 5 students enrolled in all 5 courses
    // ═══════════════════════════════════════════════
    console.log('🎟️  Seeding enrollments...');
    const enrollData: any[] = [];
    for (const stu of allStudents) {
        for (const co of courses) {
            enrollData.push({ userId: stu.id, courseId: co.id, enrolledAt: daysAgo(45) });
        }
    }
    await prisma.enrollment.createMany({ data: enrollData, skipDuplicates: true });
    console.log(\`  ✓ \${enrollData.length} inscriptions\`);

    // ═══════════════════════════════════════════════
    // 9. LESSON PROGRESS — Rayen ~75%, others 30-60%
    // ═══════════════════════════════════════════════
    console.log('✅ Seeding lesson progress...');
    function pickRandom<T>(arr: T[], ratio: number): T[] {
        const n = Math.floor(arr.length * ratio);
        const shuffled = [...arr].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, n);
    }
    const allLessons = courses.flatMap(c => c.modules.flatMap((m: any) => m.lessons));
    const progressData: any[] = [];
    // Rayen: 75% of all lessons, completedAt spread over last 30 days
    for (const l of pickRandom(allLessons, 0.75)) {
        progressData.push({ userId: rayen.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
    }
    // Other students: random 30-60%
    const ratios = [0.55, 0.5, 0.4, 0.3];
    const others = [stYassine, stMariem, stNour, stHamza];
    for (let i = 0; i < others.length; i++) {
        for (const l of pickRandom(allLessons, ratios[i])) {
            progressData.push({ userId: others[i].id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
        }
    }
    await prisma.lessonProgress.createMany({ data: progressData, skipDuplicates: true });
    console.log(\`  ✓ \${progressData.length} progressions de leçons\`);
`;

fs.appendFileSync(target, chunk, 'utf8');
console.log('Appended Sections 7-9 to seed.ts. Total lines:');
const total = fs.readFileSync(target, 'utf8').split('\n').length;
console.log(total);
