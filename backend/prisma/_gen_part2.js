const fs = require('fs');
const path = require('path');
const target = path.join(__dirname, 'seed.ts');

const chunk = `

    // ═══════════════════════════════════════════════
    // 10. QUIZZES — 5 course quizzes + 5 final exams (Tunisian Bac focus)
    // ═══════════════════════════════════════════════
    console.log('📝 Seeding quizzes & exams...');

    type QDef = { q: string; opts: string[]; correct: number };
    type QuizDef = {
        title: string; description: string; duration: number; type: string;
        authorId: number; courseId: number; groupId: number; questions: QDef[];
    };

    const mathCourseQ: QDef[] = [
        { q: 'La suite (u_n) définie par u_n = 2n+1 est :', opts: ['Arithmétique de raison 2', 'Géométrique de raison 2', 'Constante', 'Ni l\\'une ni l\\'autre'], correct: 0 },
        { q: 'lim (1/n) quand n tend vers +infini =', opts: ['0', '1', '+infini', 'N\\'existe pas'], correct: 0 },
        { q: 'Une suite géométrique de raison q converge si et seulement si :', opts: ['q > 1', '|q| < 1', 'q = 1', 'q est positif'], correct: 1 },
        { q: 'La suite u_n = (-1)^n :', opts: ['Converge vers 0', 'Converge vers 1', 'Diverge sans limite', 'Tend vers +infini'], correct: 2 },
        { q: 'Si u_(n+1) = f(u_n) converge vers L, alors L vérifie :', opts: ['f(L) = 0', 'f(L) = L', 'L = 0', 'f\\'(L) = 1'], correct: 1 },
    ];
    const mathExamQ: QDef[] = [
        { q: 'Soit u_n = 3n - 5. Calculer u_10.', opts: ['25', '30', '20', '15'], correct: 0 },
        { q: 'La somme S = 1+2+3+...+100 vaut :', opts: ['5000', '5050', '4950', '10100'], correct: 1 },
        { q: 'lim (n^2 + 3n) / (2n^2 - 1) quand n tend vers +infini :', opts: ['0', '1/2', '+infini', '3'], correct: 1 },
        { q: 'Une suite croissante et majorée est :', opts: ['Convergente', 'Divergente', 'Constante', 'On ne peut rien dire'], correct: 0 },
        { q: 'Si lim u_n = 2 et lim v_n = 3, alors lim (u_n * v_n) =', opts: ['5', '6', '0', 'Indéterminé'], correct: 1 },
        { q: 'La suite u_n = n*sin(1/n) tend vers :', opts: ['0', '1', '+infini', 'N\\'existe pas'], correct: 1 },
        { q: 'Pour une suite géométrique de raison q=1/2 et u_0=8 : u_3 =', opts: ['1', '2', '4', '0.5'], correct: 0 },
        { q: 'Le théorème des gendarmes s\\'applique pour montrer :', opts: ['La monotonie', 'La convergence par encadrement', 'La divergence', 'L\\'unicité'], correct: 1 },
    ];

    const pcCourseQ: QDef[] = [
        { q: 'L\\'unité SI de l\\'accélération est :', opts: ['m/s', 'm/s^2', 'kg.m/s', 'N'], correct: 1 },
        { q: 'La 2eme loi de Newton s\\'écrit :', opts: ['F = m*v', 'F = m*a', 'F = m*g', 'F = E_c'], correct: 1 },
        { q: 'La période d\\'un pendule élastique de masse m et raideur k est :', opts: ['T = 2*pi*racine(m/k)', 'T = 2*pi*racine(k/m)', 'T = m/k', 'T = k*m'], correct: 0 },
        { q: 'Dans un MRUV, la vitesse :', opts: ['Est constante', 'Varie linéairement avec t', 'Varie en t^2', 'Est nulle'], correct: 1 },
        { q: 'Le poids d\\'un objet sur Terre est dirigé :', opts: ['Vers le haut', 'Vers le centre de la Terre', 'Horizontalement', 'Selon le mouvement'], correct: 1 },
    ];
    const pcExamQ: QDef[] = [
        { q: 'Un mobile a x(t) = 2t^2 - 3t + 1. Sa vitesse à t=2s est :', opts: ['1 m/s', '5 m/s', '8 m/s', '11 m/s'], correct: 1 },
        { q: 'Sur un plan incliné à 30 deg sans frottement, l\\'accélération est :', opts: ['g', 'g/2', 'g*sqrt(3)/2', 'g/4'], correct: 1 },
        { q: 'L\\'énergie cinétique d\\'une masse m=2kg à v=10m/s est :', opts: ['10 J', '50 J', '100 J', '200 J'], correct: 2 },
        { q: 'La 3eme loi de Newton est :', opts: ['Inertie', 'F = ma', 'Action-réaction', 'Conservation de l\\'énergie'], correct: 2 },
        { q: 'Pour un ressort de raideur k=100 N/m, la force pour x=0.05m :', opts: ['1 N', '5 N', '10 N', '50 N'], correct: 1 },
        { q: 'La période d\\'un pendule simple de longueur L=1m (g=10) :', opts: ['~0.5 s', '~1 s', '~2 s', '~6.28 s'], correct: 2 },
        { q: 'Énergie mécanique d\\'un oscillateur conservatif :', opts: ['Augmente', 'Diminue', 'Constante', 'Oscille'], correct: 2 },
        { q: 'Un objet en chute libre (sans frottement) a a =', opts: ['0', 'g', '-g', 'mg'], correct: 1 },
    ];

    const svtCourseQ: QDef[] = [
        { q: 'Combien de chromosomes possède un gamete humain ?', opts: ['46', '23', '92', '24'], correct: 1 },
        { q: 'En F2 (un gène, dominance complète), les proportions sont :', opts: ['1:1', '3:1', '9:3:3:1', '1:2:1'], correct: 1 },
        { q: 'Le crossing-over se produit pendant :', opts: ['Mitose', 'Prophase I de méiose', 'Métaphase II', 'Interphase'], correct: 1 },
        { q: 'L\\'hémophilie est une maladie :', opts: ['Autosomique dominante', 'Liée à X récessive', 'Liée à Y', 'Mitochondriale'], correct: 1 },
        { q: 'Le brassage interchromosomique génère, chez l\\'humain :', opts: ['2^23 combinaisons', '2^46 combinaisons', '23 combinaisons', '46 combinaisons'], correct: 0 },
    ];
    const svtExamQ: QDef[] = [
        { q: 'Un croisement test donne 50% de phénotypes parentaux et 50% de recombinés. Les gènes sont :', opts: ['Liés', 'Indépendants', 'Identiques', 'Sur Y'], correct: 1 },
        { q: 'Si distance génétique = 10 cM, le % de recombinaison est :', opts: ['1%', '10%', '50%', '90%'], correct: 1 },
        { q: 'L\\'ADN est composé de :', opts: ['Acides aminés', 'Nucléotides', 'Sucres seulement', 'Protéines'], correct: 1 },
        { q: 'Combien de divisions dans la méiose ?', opts: ['1', '2', '3', '4'], correct: 1 },
        { q: 'Une femme vectrice (Xa X) et un homme sain : % filles atteintes ?', opts: ['0%', '25%', '50%', '100%'], correct: 0 },
        { q: 'Le caryotype 47,XXY correspond à :', opts: ['Trisomie 21', 'Klinefelter', 'Turner', 'Normal'], correct: 1 },
        { q: 'Les bases complémentaires de l\\'ADN sont :', opts: ['A-T et G-C', 'A-G et T-C', 'A-C et T-G', 'A-U et G-C'], correct: 0 },
        { q: 'La méiose produit :', opts: ['2 cellules diploides', '4 cellules haploides', '4 cellules diploides', '2 cellules haploides'], correct: 1 },
    ];

    const philoCourseQ: QDef[] = [
        { q: 'Qui a énoncé "Je pense, donc je suis" ?', opts: ['Kant', 'Descartes', 'Sartre', 'Freud'], correct: 1 },
        { q: 'L\\'inconscient freudien est :', opts: ['La conscience", 'Le subconscient pré-conscient', 'Des contenus refoulés inaccessibles', 'L\\'instinct'], correct: 2 },
        { q: 'Le plan classique d\\'une dissertation philosophique est :', opts: ['Avantages/Inconvénients', 'Thèse/Antithèse/Synthèse', 'Cause/Conséquence', 'Pour/Contre'], correct: 1 },
        { q: 'Selon Sartre, l\\'inconscient est :', opts: ['Une vérité scientifique', 'Une mauvaise foi', 'Une fiction', 'Un héritage'], correct: 1 },
        { q: 'Le Surmoi représente, chez Freud :', opts: ['Les pulsions', 'La réalité', 'Les interdits moraux', 'Le rêve'], correct: 2 },
    ];
    const philoExamQ: QDef[] = [
        { q: 'Le doute hyperbolique cartésien sert à :', opts: ['Détruire la connaissance', 'Trouver une certitude indubitable', 'Critiquer la religion', 'Rejeter les sens'], correct: 1 },
        { q: 'Les actes manqués chez Freud révèlent :', opts: ['La fatigue', 'L\\'inconscient', 'L\\'inattention', 'La maladie'], correct: 1 },
        { q: 'Quel philosophe critique l\\'inconscient comme mauvaise foi ?', opts: ['Hegel', 'Sartre', 'Nietzsche', 'Marx'], correct: 1 },
        { q: 'La conscience cartésienne est :', opts: ['Opaque', 'Transparente à elle-même', 'Inaccessible', 'Trompeuse'], correct: 1 },
        { q: 'Le Ça représente :', opts: ['La morale', 'Les pulsions', 'La raison', 'Le surmoi'], correct: 1 },
        { q: 'Une bonne problématique philosophique est :', opts: ['Une question simple', 'Une question avec tension', 'Une affirmation', 'Une réponse'], correct: 1 },
        { q: 'Au Bac TN, durée de l\\'épreuve de philo :', opts: ['2h', '3h', '4h', '5h'], correct: 2 },
        { q: 'L\\'introduction d\\'une dissertation comporte :', opts: ['Seulement la thèse', 'Amorce, sujet, problématique, plan', 'La conclusion', 'Des exemples'], correct: 1 },
    ];

    const engCourseQ: QDef[] = [
        { q: 'Choose the correct form: "If I _____ rich, I would travel."', opts: ['am', 'was', 'were', 'be'], correct: 2 },
        { q: 'What is the synonym of "significant"?', opts: ['Important', 'Trivial', 'Boring', 'Quick'], correct: 0 },
        { q: 'A standard Bac essay is approximately:', opts: ['100 words', '200-250 words', '500 words', '1000 words'], correct: 1 },
        { q: 'Linking word for contrast:', opts: ['Therefore', 'However', 'Moreover', 'Firstly'], correct: 1 },
        { q: 'Tunisian Bac English exam includes:', opts: ['Only writing', 'Reading + writing + listening', 'Only speaking', 'Only translation'], correct: 1 },
    ];
    const engExamQ: QDef[] = [
        { q: 'Past perfect form of "go":', opts: ['went', 'gone', 'had gone', 'was going'], correct: 2 },
        { q: 'Antonym of "ancient":', opts: ['Old', 'Modern', 'Ruined', 'Famous'], correct: 1 },
        { q: '"She has been studying since 8am" expresses:', opts: ['Past simple', 'Present perfect continuous', 'Future', 'Past perfect'], correct: 1 },
        { q: 'Choose the right preposition: "He is good ___ math."', opts: ['in', 'at', 'on', 'for'], correct: 1 },
        { q: 'What does "they" refer to in: "Students passed the exam. They were happy."', opts: ['Exam', 'Students', 'Both', 'None'], correct: 1 },
        { q: 'Best topic sentence for an essay on technology:', opts: ['I like technology.', 'Technology has transformed modern education in profound ways.', 'Technology is good.', 'Tech.'], correct: 1 },
        { q: 'Identify the passive: "The cake _____ by Mom."', opts: ['baked', 'is baking', 'was baked', 'bakes'], correct: 2 },
        { q: 'Conditional type 2 is used for:', opts: ['Real present', 'Hypothetical present', 'Past regret', 'Future certain'], correct: 1 },
    ];

    const quizDefs: QuizDef[] = [
        { title: 'Quiz — Suites numériques', description: 'Quiz de cours sur les suites et limites.', duration: 15, type: 'COURSE', authorId: trAhmed.id, courseId: cMath.id, groupId: grpMath.id, questions: mathCourseQ },
        { title: 'Examen Bac blanc — Mathématiques', description: 'Examen complet type Bac SE.', duration: 60, type: 'EXAM', authorId: trAhmed.id, courseId: cMath.id, groupId: grpMath.id, questions: mathExamQ },
        { title: 'Quiz — Mécanique', description: 'Quiz sur les lois de Newton et la cinématique.', duration: 15, type: 'COURSE', authorId: trMehdi.id, courseId: cPC.id, groupId: grpPC.id, questions: pcCourseQ },
        { title: 'Examen Bac blanc — Physique-Chimie', description: 'Examen final type Bac.', duration: 60, type: 'EXAM', authorId: trMehdi.id, courseId: cPC.id, groupId: grpPC.id, questions: pcExamQ },
        { title: 'Quiz — Génétique mendélienne', description: 'Lois de Mendel et brassage.', duration: 15, type: 'COURSE', authorId: trSalma.id, courseId: cSVT.id, groupId: grpSVT.id, questions: svtCourseQ },
        { title: 'Examen Bac blanc — SVT', description: 'Examen complet SVT type Bac.', duration: 60, type: 'EXAM', authorId: trSalma.id, courseId: cSVT.id, groupId: grpSVT.id, questions: svtExamQ },
        { title: 'Quiz — Conscience et inconscient', description: 'Notions clés de Descartes à Freud.', duration: 15, type: 'COURSE', authorId: trKarim.id, courseId: cPhilo.id, groupId: grpPhilo.id, questions: philoCourseQ },
        { title: 'Examen Bac blanc — Philosophie', description: 'Sujet type dissertation et notions.', duration: 60, type: 'EXAM', authorId: trKarim.id, courseId: cPhilo.id, groupId: grpPhilo.id, questions: philoExamQ },
        { title: 'Quiz — Reading & Writing', description: 'Bac English course quiz.', duration: 15, type: 'COURSE', authorId: trSarah.id, courseId: cEng.id, groupId: grpEng.id, questions: engCourseQ },
        { title: 'Mock Bac — English', description: 'Full mock Bac English exam.', duration: 60, type: 'EXAM', authorId: trSarah.id, courseId: cEng.id, groupId: grpEng.id, questions: engExamQ },
    ];

    const quizzes: any[] = [];
    for (const q of quizDefs) {
        const created = await prisma.quiz.create({
            data: {
                title: q.title, description: q.description, duration: q.duration, type: q.type,
                isPublished: true, isAiGenerated: false, authorId: q.authorId,
                courseId: q.courseId, groupId: q.groupId,
                questions: { create: q.questions.map((qq, i) => ({ questionText: qq.q, options: qq.opts, correctOption: qq.correct, order: i + 1 })) },
            },
            include: { questions: true },
        });
        quizzes.push(created);
    }
    console.log(\`  ✓ \${quizzes.length} quiz/examens (avec \${quizzes.reduce((s,q)=>s+q.questions.length,0)} questions au total)\`);

    // ═══════════════════════════════════════════════
    // 11. QUIZ ATTEMPTS — Rayen attempted all 10, others attempted 5 course quizzes
    // ═══════════════════════════════════════════════
    console.log('🎯 Seeding quiz attempts...');
    function buildAnswers(qs: any[], correctRatio: number): { answers: number[], score: number } {
        const ans: number[] = [];
        let correct = 0;
        for (const q of qs) {
            if (Math.random() < correctRatio) {
                ans.push(q.correctOption);
                correct++;
            } else {
                const wrong = (q.correctOption + 1 + Math.floor(Math.random() * (q.options.length - 1))) % q.options.length;
                ans.push(wrong);
            }
        }
        return { answers: ans, score: Math.round((correct / qs.length) * 100) };
    }

    // Rayen: high scores everywhere except philo (his weak spot, ~60%)
    const rayenRatios = [0.9, 0.85, 0.85, 0.8, 0.9, 0.85, 0.6, 0.65, 0.85, 0.8];
    for (let i = 0; i < quizzes.length; i++) {
        const quiz = quizzes[i];
        const { answers, score } = buildAnswers(quiz.questions, rayenRatios[i]);
        const startedAt = daysAgo(Math.floor(Math.random() * 20) + 1);
        await prisma.quizAttempt.create({
            data: {
                userId: rayen.id, quizId: quiz.id, score, totalQuestions: quiz.questions.length,
                answers: JSON.stringify(answers), startedAt,
                completedAt: new Date(startedAt.getTime() + quiz.duration * 60000),
            },
        });
    }
    // Other students: only the 5 COURSE quizzes (indices 0,2,4,6,8) with varied scores
    const courseQuizIndices = [0, 2, 4, 6, 8];
    const othersRatios: { [k: number]: number[] } = {
        [stYassine.id]: [0.8, 0.7, 0.85, 0.6, 0.75],
        [stMariem.id]: [0.75, 0.85, 0.7, 0.7, 0.8],
        [stNour.id]: [0.6, 0.55, 0.65, 0.7, 0.6],
        [stHamza.id]: [0.5, 0.4, 0.55, 0.45, 0.5],
    };
    for (const stu of [stYassine, stMariem, stNour, stHamza]) {
        const ratios = othersRatios[stu.id];
        for (let j = 0; j < courseQuizIndices.length; j++) {
            const quiz = quizzes[courseQuizIndices[j]];
            const { answers, score } = buildAnswers(quiz.questions, ratios[j]);
            const startedAt = daysAgo(Math.floor(Math.random() * 25) + 1);
            await prisma.quizAttempt.create({
                data: {
                    userId: stu.id, quizId: quiz.id, score, totalQuestions: quiz.questions.length,
                    answers: JSON.stringify(answers), startedAt,
                    completedAt: new Date(startedAt.getTime() + quiz.duration * 60000),
                },
            });
        }
    }
    const totalAttempts = await prisma.quizAttempt.count();
    console.log(\`  ✓ \${totalAttempts} tentatives de quiz\`);

    // ═══════════════════════════════════════════════
    // 12. LIVE SESSIONS — 4 past + 4 upcoming
    // ═══════════════════════════════════════════════
    console.log('📹 Seeding live sessions...');
    const liveData = [
        // PAST
        { title: 'Révision suites — Bac blanc', roomName: 'eduplus-math-rev-2024', groupId: grpMath.id, trainerId: trAhmed.id, status: 'ENDED', scheduledAt: daysAgo(5), startedAt: daysAgo(5), endedAt: new Date(daysAgo(5).getTime() + 90 * 60000) },
        { title: 'TP Mécanique en direct', roomName: 'eduplus-pc-tp-meca', groupId: grpPC.id, trainerId: trMehdi.id, status: 'ENDED', scheduledAt: daysAgo(3), startedAt: daysAgo(3), endedAt: new Date(daysAgo(3).getTime() + 75 * 60000) },
        { title: 'Correction sujet génétique', roomName: 'eduplus-svt-correction', groupId: grpSVT.id, trainerId: trSalma.id, status: 'ENDED', scheduledAt: daysAgo(7), startedAt: daysAgo(7), endedAt: new Date(daysAgo(7).getTime() + 60 * 60000) },
        { title: 'Bac speaking practice', roomName: 'eduplus-eng-speak-1', groupId: grpEng.id, trainerId: trSarah.id, status: 'ENDED', scheduledAt: daysAgo(2), startedAt: daysAgo(2), endedAt: new Date(daysAgo(2).getTime() + 60 * 60000) },
        // UPCOMING
        { title: 'Marathon Bac — Toutes les suites', roomName: 'eduplus-math-marathon', groupId: grpMath.id, trainerId: trAhmed.id, status: 'SCHEDULED', scheduledAt: hoursFromNow(20) },
        { title: 'Séance Q&R oscillateurs', roomName: 'eduplus-pc-qa-osc', groupId: grpPC.id, trainerId: trMehdi.id, status: 'SCHEDULED', scheduledAt: hoursFromNow(48) },
        { title: 'Méthodologie dissertation philo', roomName: 'eduplus-philo-dissert', groupId: grpPhilo.id, trainerId: trKarim.id, status: 'SCHEDULED', scheduledAt: hoursFromNow(72) },
        { title: 'Mock Bac Listening', roomName: 'eduplus-eng-mock-listen', groupId: grpEng.id, trainerId: trSarah.id, status: 'SCHEDULED', scheduledAt: hoursFromNow(120) },
    ];
    for (const ls of liveData) {
        await prisma.liveSession.create({ data: ls as any });
    }
    console.log(\`  ✓ \${liveData.length} sessions live (4 passées + 4 à venir)\`);
`;

fs.appendFileSync(target, chunk, 'utf8');
console.log('Appended Sections 10-12. Total lines:');
console.log(fs.readFileSync(target, 'utf8').split('\n').length);
