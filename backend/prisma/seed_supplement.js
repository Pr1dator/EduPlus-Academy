const fs = require('fs');
const path = require('path');

const seedPath = path.join(__dirname, 'seed.ts');
let seed = fs.readFileSync(seedPath, 'utf8');

// Helper to find insertion point after a marker line
function insertAfter(marker, content) {
    const idx = seed.indexOf(marker);
    if (idx === -1) {
        console.warn(`Marker not found: ${marker.substring(0, 50)}...`);
        return false;
    }
    const insertIdx = idx + marker.length;
    seed = seed.slice(0, insertIdx) + '\n' + content + seed.slice(insertIdx);
    return true;
}

// Helper to replace a block
function replaceBlock(oldBlock, newBlock) {
    if (!seed.includes(oldBlock)) {
        console.warn(`Block not found: ${oldBlock.substring(0, 50)}...`);
        return false;
    }
    seed = seed.replace(oldBlock, newBlock);
    return true;
}

// ═══════════════════════════════════════════════
// 1. ADD COLLÈGE & PRIMAIRE GROUPS (after existing groups, before "Set Rayen's selected level")
// ═══════════════════════════════════════════════
const collegePrimaryGroups = `
    // ── Collège groups ──
    const lv7eme = levelMap.get('7ème Base');
    const lv8eme = levelMap.get('8ème Base');
    const lv9eme = levelMap.get('9ème Base');
    const grpColArabe = await makeGroup('G1', lv7eme.id, 200);
    const grpColMath = await makeGroup('G1', lv7eme.id, 201);
    const grpColPC = await makeGroup('G1', lv8eme.id, 202);
    const grpColSVT = await makeGroup('G1', lv8eme.id, 203);
    const grpColFr = await makeGroup('G1', lv8eme.id, 204);
    const grpColAng = await makeGroup('G1', lv9eme.id, 205);

    // ── Primaire groups ──
    const lv3prim = levelMap.get('3ème Primaire');
    const lv4prim = levelMap.get('4ème Primaire');
    const lv5prim = levelMap.get('5ème Primaire');
    const lv6prim = levelMap.get('6ème Primaire');
    const grpPrimArabe = await makeGroup('G1', lv4prim.id, 100);
    const grpPrimMath = await makeGroup('G1', lv4prim.id, 101);
    const grpPrimFr = await makeGroup('G1', lv5prim.id, 102);
    const grpPrimSci = await makeGroup('G1', lv5prim.id, 103);
`;

insertAfter("    console.log('  ✓ 8 groupes (Math, PC, SVT, Philo, Anglais B2, Allemand B1, Espagnol A2, Italien B1)');", collegePrimaryGroups);

// ═══════════════════════════════════════════════
// 2. ADD AYA SUBSCRIPTIONS (in subscriptions section)
// ═══════════════════════════════════════════════
const ayaSubs = `
    // Aya: language packs + Collège packs
    const ayaPackIds = [400, 402, 403, 404, 201, 205];
    for (const packId of ayaPackIds) {
        subs.push({ userId: stAya.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }
`;

insertAfter("    for (const s of allStudents.slice(1)) {", ayaSubs);

// ═══════════════════════════════════════════════
// 3. ADD COLLÈGE, PRIMAIRE, AND LANGUAGE COURSES (after existing courseDefs, before enrollments)
// ═══════════════════════════════════════════════
const extraCourses = `
        // ═════ Collège Arabe ═════
        {
            title: 'Arabe Collège — Compréhension et Expression',
            description: 'Programme officiel tunisien du Collège : lecture, grammaire, orthographe et expression écrite.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80',
            authorId: trAhmed.id, subject: 'Arabe', type: CourseType.CLASS,
            packId: 200, groupId: grpColArabe.id, levelId: lv7eme.id,
            modules: [
                {
                    title: 'Module 1 — Lecture et compréhension', order: 1,
                    lessons: [
                        { title: 'Texte : Le marché de la médina', type: LessonType.TEXT, order: 1, content: 'Le marché de la médina est un lieu animé où les vendeurs proposent leurs marchandises : épices, tapis, poteries et bijoux artisanaux. C\'est un héritage culturel tunisien vivant transmis de père en fils depuis des siècles. Le texte décrit les odeurs, les couleurs et les bruits caractéristiques de ce lieu traditionnel.' },
                        { title: 'Vidéo — Poésie arabe moderne', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/4n6E-3gGwMQ' },
                    ],
                },
                {
                    title: 'Module 2 — Grammaire arabe', order: 2,
                    lessons: [
                        { title: 'Les pronoms relatifs en arabe', type: LessonType.TEXT, order: 1, content: 'Les pronoms relatifs en arabe classique (qui, que, dont) servent à relier deux propositions. Exemples : "الولد الذي نجح" (l\'enfant qui a réussi), "الكتاب الذي قرأته" (le livre que j\'ai lu). Attention à la concordance des temps et à l\'accord en genre et nombre.' },
                        { title: 'Fiche PDF — Exercices de grammaire', type: LessonType.PDF, order: 2, url: 'https://www.devoir.tn/pluginfile.php/50001/mod_resource/content/1/arabe-college-grammaire.pdf' },
                    ],
                },
            ],
        },
        // ═════ Collège Mathématiques ═════
        {
            title: 'Mathématiques Collège — Fonctions et Géométrie',
            description: 'Chapitres clés du Collège : fonctions linéaires et affines, théorème de Pythagore, trigonométrie dans le triangle rectangle.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80',
            authorId: trAhmed.id, subject: 'Mathématiques', type: CourseType.CLASS,
            packId: 201, groupId: grpColMath.id, levelId: lv7eme.id,
            modules: [
                {
                    title: 'Module 1 — Fonctions linéaires', order: 1,
                    lessons: [
                        { title: 'Définition et représentation graphique', type: LessonType.TEXT, order: 1, content: 'Une fonction linéaire est de la forme f(x) = ax. Sa représentation graphique est une droite passant par l\'origine. Le coefficient a est la pente (tangente de l\'angle avec l\'axe des abscisses). Exemple : f(x)=2x donne une droite passant par (0,0) et (1,2). Signe de a : si a>0 la fonction est croissante, si a<0 elle est décroissante.' },
                        { title: 'Vidéo — Fonctions affines', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/8B2Qx5i6c2g' },
                        { title: 'Exercices PDF', type: LessonType.PDF, order: 3, url: 'https://www.devoir.tn/pluginfile.php/50002/mod_resource/content/1/math-college-fonctions.pdf' },
                    ],
                },
                {
                    title: 'Module 2 — Théorème de Pythagore', order: 2,
                    lessons: [
                        { title: 'Pythagore et sa réciproque', type: LessonType.TEXT, order: 1, content: 'Théorème de Pythagore : dans un triangle rectangle, le carré de l\'hypoténuse est égal à la somme des carrés des deux autres côtés. Formule : BC² = AB² + AC². Réciproque : si BC² = AB² + AC² alors le triangle est rectangle en A. Contraposée : si BC² ≠ AB² + AC² alors le triangle n\'est pas rectangle.' },
                        { title: 'Schéma — Applications', type: LessonType.IMAGE, order: 2, url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80' },
                    ],
                },
            ],
        },
        // ═════ Collège Physique-Chimie ═════
        {
            title: 'Physique-Chimie Collège — Métrologie et Électricité',
            description: 'Mesures physiques, circuit électrique, loi d\'Ohm et chimie des solutions. Programme tunisien Collège.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1614935151651-0bea6508db6b?w=800&q=80',
            authorId: trMehdi.id, subject: 'Physique-Chimie', type: CourseType.CLASS,
            packId: 202, groupId: grpColPC.id, levelId: lv8eme.id,
            modules: [
                {
                    title: 'Module 1 — Électricité', order: 1,
                    lessons: [
                        { title: 'Loi d\'Ohm et circuits', type: LessonType.TEXT, order: 1, content: 'La loi d\'Ohm s\'écrit U = R × I, où U est la tension en volts (V), R la résistance en ohms (Ω), et I l\'intensité en ampères (A). Dans un circuit en série, l\'intensité est la même partout et les tensions s\'ajoutent. Dans un circuit en dérivation, la tension est la même aux bornes de chaque dipôle et les intensités se répartissent. Exemple : une résistance de 10 Ω parcourue par un courant de 0.5 A a une tension de 5 V.' },
                        { title: 'Vidéo — Montages électriques', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/N5x7GgKL9j8' },
                    ],
                },
            ],
        },
        // ═════ Collège SVT ═════
        {
            title: 'SVT Collège — La Cellule et l\'Organisme',
            description: 'Structure de la cellule, organisation de l\'organisme, système nerveux et reproduction.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&q=80',
            authorId: trSalma.id, subject: 'SVT', type: CourseType.CLASS,
            packId: 203, groupId: grpColSVT.id, levelId: lv8eme.id,
            modules: [
                {
                    title: 'Module 1 — La cellule', order: 1,
                    lessons: [
                        { title: 'Structure et fonctions cellulaires', type: LessonType.TEXT, order: 1, content: 'La cellule est l\'unité de base de tout organisme vivant. Elle est composée d\'une membrane, d\'un cytoplasme et d\'un noyau. Les cellules peuvent être animales (sans paroi, sans chloroplastes) ou végétales (avec paroi cellulosique et chloroplastes). Les organites : mitochondries (production d\'énergie), ribosomes (synthèse protéique), appareil de Golgi (tri et transport).' },
                        { title: 'Schéma — Cellule animale vs végétale', type: LessonType.IMAGE, order: 2, url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80' },
                    ],
                },
            ],
        },
        // ═════ Collège Français ═════
        {
            title: 'Français Collège — Grammaire et Littérature',
            description: 'Conjugaison, syntaxe, analyse de texte littéraire et expression écrite. Programme tunisien Collège.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
            authorId: trKarim.id, subject: 'Français', type: CourseType.CLASS,
            packId: 204, groupId: grpColFr.id, levelId: lv8eme.id,
            modules: [
                {
                    title: 'Module 1 — Analyse de texte', order: 1,
                    lessons: [
                        { title: 'Le résumé et la problématique', type: LessonType.TEXT, order: 1, content: 'L\'analyse d\'un texte littéraire commence par la lecture attentive. Identifier : le genre (poésie, théâtre, prose), le narrateur, les personnages, le cadre spatio-temporel, et le thème principal. La problématique doit interroger le texte sans le résumer. Exemple : « Comment l\'auteur dénonce-t-il les inégalités sociales à travers le personnage de Jean ? »' },
                        { title: 'Fiche PDF — Méthodologie analyse', type: LessonType.PDF, order: 2, url: 'https://www.devoir.tn/pluginfile.php/50003/mod_resource/content/1/francais-college-analyse.pdf' },
                    ],
                },
            ],
        },
        // ═════ Collège Anglais ═════
        {
            title: 'English Collège — Communication Basics',
            description: 'Introductory English for Collège students : greetings, daily routines, present simple and continuous, basic vocabulary.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800&q=80',
            authorId: trSarah.id, language: 'English', languageLevel: LanguageLevel.A2, type: CourseType.LANGUAGE,
            packId: 205, groupId: grpColAng.id, levelId: lv9eme.id,
            modules: [
                {
                    title: 'Module 1 — Daily life', order: 1,
                    lessons: [
                        { title: 'Present simple and routines', type: LessonType.TEXT, order: 1, content: 'The present simple is used for habits and routines. Structure : subject + base verb (+s for he/she/it). Examples : I wake up at 7am. She goes to school by bus. Signal words : always, usually, sometimes, never. Daily routine vocabulary : wake up, brush teeth, have breakfast, go to school, do homework, watch TV, go to bed.' },
                        { title: 'Vidéo — A day in Tunis', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/5r_3_Kj4i0E' },
                    ],
                },
            ],
        },
        // ═════ Primaire Arabe ═════
        {
            title: 'Arabe Primaire — Lecture et Écriture',
            description: 'Apprentissage de la lecture en arabe, vocabulaire enrichi et premières règles de grammaire.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80',
            authorId: trAhmed.id, subject: 'Arabe', type: CourseType.CLASS,
            packId: 100, groupId: grpPrimArabe.id, levelId: lv4prim.id,
            modules: [
                {
                    title: 'Module 1 — Lettres et mots', order: 1,
                    lessons: [
                        { title: 'Les lettres de l\'alphabet arabe', type: LessonType.TEXT, order: 1, content: 'L\'alphabet arabe compte 28 lettres. Chaque lettre peut avoir 4 formes selon sa position dans le mot : isolée, initiale, médiane et finale. Les voyelles (harakat) : fatha (a), damma (ou), kasra (i). Exercice : lire et écrire des mots simples de 3 lettres.' },
                        { title: 'Image — Carte des lettres', type: LessonType.IMAGE, order: 2, url: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=800&q=80' },
                    ],
                },
            ],
        },
        // ═════ Primaire Mathématiques ═════
        {
            title: 'Mathématiques Primaire — Nombres et Opérations',
            description: 'Addition, soustraction, multiplication, division et introduction aux fractions.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80',
            authorId: trAhmed.id, subject: 'Mathématiques', type: CourseType.CLASS,
            packId: 101, groupId: grpPrimMath.id, levelId: lv4prim.id,
            modules: [
                {
                    title: 'Module 1 — Les opérations', order: 1,
                    lessons: [
                        { title: 'Addition et soustraction', type: LessonType.TEXT, order: 1, content: 'L\'addition combine deux nombres pour obtenir une somme. La soustraction retire un nombre d\'un autre pour obtenir une différence. Exemples : 45 + 23 = 68 ; 67 - 29 = 38. Technique de la retenue et de l\'emprunt. Vérification : la différence + le nombre soustrait = le nombre de départ.' },
                        { title: 'Vidéo — Multiplication par 2 et 3', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/5r_3_Kj4i0E' },
                    ],
                },
            ],
        },
        // ═════ Primaire Français ═════
        {
            title: 'Français Primaire — Lire et Écrire',
            description: 'Lecture compréhension, orthographe, conjugaison au présent et expression orale.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
            authorId: trKarim.id, subject: 'Français', type: CourseType.CLASS,
            packId: 102, groupId: grpPrimFr.id, levelId: lv5prim.id,
            modules: [
                {
                    title: 'Module 1 — Lecture', order: 1,
                    lessons: [
                        { title: 'Comprendre un récit', type: LessonType.TEXT, order: 1, content: 'Un récit raconte une histoire avec un début, un milieu et une fin. Les personnages sont les acteurs de l\'histoire. Le décor est le lieu où se passe l\'histoire. Exercice : lire le texte « Le petit chercheur de trésors » et répondre aux questions : Qui est le héros ? Où se passe l\'histoire ? Quel est le problème ? Comment est-il résolu ?' },
                        { title: 'Fiche PDF — Exercices de lecture', type: LessonType.PDF, order: 2, url: 'https://www.devoir.tn/pluginfile.php/50004/mod_resource/content/1/francais-primaire-lecture.pdf' },
                    ],
                },
            ],
        },
        // ═════ Primaire Sciences ═════
        {
            title: 'Sciences Primaire — Découvrir le Monde',
            description: 'Le corps humain, les animaux, les plantes, l\'eau et l\'air. Programme tunisien Primaire.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&q=80',
            authorId: trSalma.id, subject: 'Sciences', type: CourseType.CLASS,
            packId: 103, groupId: grpPrimSci.id, levelId: lv5prim.id,
            modules: [
                {
                    title: 'Module 1 — Le corps humain', order: 1,
                    lessons: [
                        { title: 'Les cinq sens', type: LessonType.TEXT, order: 1, content: 'L\'homme possède cinq sens pour percevoir le monde : la vue (yeux), l\'ouïe (oreilles), l\'odorat (nez), le goût (langue) et le toucher (peau). Chaque sens envoie des informations au cerveau qui les interprète. Activité : identifier des objets avec les yeux bandés en utilisant le toucher et l\'odorat.' },
                        { title: 'Schéma — Les organes des sens', type: LessonType.IMAGE, order: 2, url: 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&q=80' },
                    ],
                },
            ],
        },
        // ═════ Allemand B1 ═════
        {
            title: 'Deutsch B1 — Kommunikation und Alltag',
            description: 'German B1 course : everyday communication, grammar, and cultural insights for Tunisian learners.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=800&q=80',
            authorId: trLena.id, language: 'German', languageLevel: LanguageLevel.B1, type: CourseType.LANGUAGE,
            packId: 402, groupId: grpGer.id, levelId: lvGerB1.id,
            modules: [
                {
                    title: 'Module 1 — Alltagsgespräche', order: 1,
                    lessons: [
                        { title: 'Sich vorstellen und Smalltalk', type: LessonType.TEXT, order: 1, content: 'Sich vorstellen auf Deutsch : Ich heiße [Name]. Ich bin [Alter] Jahre alt. Ich komme aus [Stadt]. Ich arbeite als [Beruf]. Smalltalk-Themen : das Wetter, Hobbys, Familie, Reisen. Nützliche Redewendungen : Wie geht es Ihnen? / Mir geht es gut, danke. / Das Wetter ist schön heute. Konjugation im Präsens : ich gehe, du gehst, er/sie/es geht, wir gehen, ihr geht, sie/Sie gehen.' },
                        { title: 'Vidéo — Deutsche Kultur', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/7rEeT-8qRbw' },
                    ],
                },
                {
                    title: 'Module 2 — Grammatik', order: 2,
                    lessons: [
                        { title: 'Perfekt und Präteritum', type: LessonType.TEXT, order: 1, content: 'Das Perfekt wird für die Vergangenheit im Alltag verwendet. Bildung : haben/sein + Partizip II. Beispiele : Ich habe gegessen. Er ist gegangen. Das Präteritum wird in der Schriftsprache und für Modalverben verwendet : Ich wollte, er konnte, wir mussten. Unterschied zu Tunisian Arabic : kein Äquivalent, da Arabisch Aspekt-basiert ist.' },
                        { title: 'Übungen PDF', type: LessonType.PDF, order: 2, url: 'https://www.devoir.tn/pluginfile.php/50005/mod_resource/content/1/deutsch-b1-grammatik.pdf' },
                    ],
                },
            ],
        },
        // ═════ Espagnol A2 ═════
        {
            title: 'Español A2 — Comunicación Cotidiana',
            description: 'Spanish A2 course : daily communication, grammar basics, and Hispanic culture for Tunisian students.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1518182170546-0766bc6d2809?w=800&q=80',
            authorId: trDiego.id, language: 'Spanish', languageLevel: LanguageLevel.A2, type: CourseType.LANGUAGE,
            packId: 403, groupId: grpEsp.id, levelId: lvEspA2.id,
            modules: [
                {
                    title: 'Module 1 — Presentarse y hablar', order: 1,
                    lessons: [
                        { title: 'Saludos y presentaciones', type: LessonType.TEXT, order: 1, content: 'Saludos : ¡Hola! / Buenos días / Buenas tardes / Buenas noches. Presentación : Me llamo [Nombre]. Soy de [país/ciudad]. Tengo [edad] años. Soy estudiante. ¿Cómo estás? / Estoy bien, gracias. ¿Y tú? El español en Túnez : muchos tunecinos estudian español por el turismo y los negocios con España y América Latina. Conjugación del presente de indicativo : -ar, -er, -ir. Ejemplo : hablar → hablo, hablas, habla, hablamos, habláis, hablan.' },
                        { title: 'Vidéo — Cultura hispana', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/LB2YhV8tWSs' },
                    ],
                },
                {
                    title: 'Module 2 — Gramática esencial', order: 2,
                    lessons: [
                        { title: 'Pretérito indefinido', type: LessonType.TEXT, order: 1, content: 'El pretérito indefinido (passé simple narratif) : acciones terminadas en el pasado. Terminaciones : -ar (hablé, hablaste, habló, hablamos, hablasteis, hablaron) ; -er/-ir (comí, comiste, comió, comimos, comisteis, comieron). Irregulares : ser/ir → fui, fuiste, fue... ; tener → tuve ; estar → estuve. Ejemplo : Ayer fui al mercado de Tunis y compré especias.' },
                        { title: 'Ejercicios PDF', type: LessonType.PDF, order: 2, url: 'https://www.devoir.tn/pluginfile.php/50006/mod_resource/content/1/espanol-a2-gramatica.pdf' },
                    ],
                },
            ],
        },
        // ═════ Italien B1 ═════
        {
            title: 'Italiano B1 — Comunicazione Quotidiana',
            description: 'Italian B1 course : conversation, grammar, and Italian culture for Tunisian learners.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1528114039593-436f5e636cb7?w=800&q=80',
            authorId: trMarco.id, language: 'Italian', languageLevel: LanguageLevel.B1, type: CourseType.LANGUAGE,
            packId: 404, groupId: grpIta.id, levelId: lvItaB1.id,
            modules: [
                {
                    title: 'Module 1 — Presentarsi e conversare', order: 1,
                    lessons: [
                        { title: 'Presentazioni e saluti', type: LessonType.TEXT, order: 1, content: 'Presentarsi in italiano : Mi chiamo [Nome]. Sono [nazionalità]. Vengo da [città]. Ho [età] anni. Sono studente/studentessa. Saluti : Ciao / Buongiorno / Buonasera / Buonanotte. Come stai? / Sto bene, grazie. E tu? L\'italiano in Tunisia : molti tunisini studiano italiano per il commercio, il turismo e le opportunità di studio in Italia. Coniugazione del presente : -are, -ere, -ire.' },
                        { title: 'Vidéo — Cultura italiana', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/6_8J0m4g3Lk' },
                    ],
                },
                {
                    title: 'Module 2 — Grammatica', order: 2,
                    lessons: [
                        { title: 'Passato prossimo e imperfetto', type: LessonType.TEXT, order: 1, content: 'Il passato prossimo (azioni completate nel passato) : ausiliare avere/essere + participio passato. Esempi : Ho mangiato una pizza. Sono andato a Roma. L\'imperfetto (azioni abituali nel passato) : -avo, -evi, -ava... Esempio : Quando ero piccolo, giocavo a calcio ogni giorno. Differenza : ieri ho mangiato (una volta) vs ogni giorno mangiavo (abitudine).' },
                        { title: 'Esercizi PDF', type: LessonType.PDF, order: 2, url: 'https://www.devoir.tn/pluginfile.php/50007/mod_resource/content/1/italiano-b1-grammatica.pdf' },
                    ],
                },
            ],
        },
`;

// Insert extra courses into courseDefs array (before the closing ] of courseDefs)
const courseDefsEndMarker = `    ];

    const courses: any[] = [];`;
const courseDefsNewEnd = `    ];

    const courses: any[] = [];`;
// Actually we need to insert BEFORE the closing ];
const courseDefsClose = `        },
    ];

    const courses: any[] = [];`;
const courseDefsNewClose = `        },
${extraCourses}
    ];

    const courses: any[] = [];`;

replaceBlock(courseDefsClose, courseDefsNewClose);

// ═══════════════════════════════════════════════
// 4. UPDATE ENROLLMENTS to include Aya in language courses
// ═══════════════════════════════════════════════
const oldEnrollmentBlock = `    for (const stu of allStudents) {
        for (const co of courses) {
            enrollData.push({ userId: stu.id, courseId: co.id, enrolledAt: daysAgo(45) });
        }
    }`;
const newEnrollmentBlock = `    for (const stu of allStudents) {
        for (const co of courses) {
            enrollData.push({ userId: stu.id, courseId: co.id, enrolledAt: daysAgo(45) });
        }
    }
    // Aya enrolled in all new language courses (Allemand, Espagnol, Italien) + Collège packs she subscribed to
    const ayaCourses = courses.filter((c: any) =>
        [402, 403, 404, 200, 201, 202, 203, 204, 205].includes(c.packId)
    );
    for (const co of ayaCourses) {
        enrollData.push({ userId: stAya.id, courseId: co.id, enrolledAt: daysAgo(30) });
    }`;
replaceBlock(oldEnrollmentBlock, newEnrollmentBlock);

// ═══════════════════════════════════════════════
// 5. UPDATE LESSON PROGRESS to include Aya
// ═══════════════════════════════════════════════
const oldProgressBlock = `    await prisma.lessonProgress.createMany({ data: progressData, skipDuplicates: true });
    console.log(\`  ✓ \${progressData.length} progressions de leçons\`);`;
const newProgressBlock = `    // Aya: 60% progress on her courses
    const ayaLessons = ayaCourses.flatMap((c: any) => c.modules.flatMap((m: any) => m.lessons));
    for (const l of pickRandom(ayaLessons, 0.6)) {
        progressData.push({ userId: stAya.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 20)) });
    }
    await prisma.lessonProgress.createMany({ data: progressData, skipDuplicates: true });
    console.log(\`  ✓ \${progressData.length} progressions de leçons\`);`;
replaceBlock(oldProgressBlock, newProgressBlock);

// ═══════════════════════════════════════════════
// 6. ADD LANGUAGE PLACEMENT TESTS (after English placement test)
// ═══════════════════════════════════════════════
const placementTests = `
    // Allemand Placement Test
    const placementGer = await prisma.placementTest.create({
        data: {
            title: 'Deutsch Placement Test — A1 bis B1',
            language: 'GERMAN',
            isPublished: true,
            questions: {
                create: [
                    { order: 1, questionText: 'Wie heißt du?', options: ['Ich bin 20.', 'Ich heiße Ahmed.', 'Ich komme aus Tunis.', 'Ich bin müde.'], correctOption: 1 },
                    { order: 2, questionText: 'Was ist die richtige Konjugation? "Wir ___ in Tunis."', options: ['wohne', 'wohnst', 'wohnen', 'wohnt'], correctOption: 2 },
                    { order: 3, questionText: 'Das Perfekt von "essen":', options: ['hat gegessen', 'ist gegessen', 'hat essen', 'ist essen'], correctOption: 0 },
                    { order: 4, questionText: 'Der Artikel von "Buch" (sächlich):', options: ['der', 'die', 'das', 'den'], correctOption: 2 },
                    { order: 5, questionText: 'Welcher Satz ist im Präteritum?', options: ['Ich gehe.', 'Ich ging.', 'Ich bin gegangen.', 'Ich werde gehen.'], correctOption: 1 },
                    { order: 6, questionText: '"Wenn ich Zeit ___, würde ich Deutsch lernen."', options: ['habe', 'hätte', 'hatte', 'haben'], correctOption: 1 },
                    { order: 7, questionText: 'Was bedeutet "die Gesundheit"?', options: ['La santé', 'L\'éducation', 'Le travail', 'La famille'], correctOption: 0 },
                    { order: 8, questionText: 'Der Genitiv von "der Mann":', options: ['des Mannes', 'dem Mann', 'den Mann', 'der Mann'], correctOption: 0 },
                ],
            },
        },
    });
    console.log(\`  ✓ Placement test "\${placementGer.title}" with 8 questions\`);

    // Espagnol Placement Test
    const placementEsp = await prisma.placementTest.create({
        data: {
            title: 'Español Placement Test — A1 hasta B1',
            language: 'SPANISH',
            isPublished: true,
            questions: {
                create: [
                    { order: 1, questionText: '¿Cómo te llamas?', options: ['Tengo 20 años.', 'Me llamo Ahmed.', 'Soy de Túnez.', 'Estoy bien.'], correctOption: 1 },
                    { order: 2, questionText: 'El presente de "hablar" (nosotros):', options: ['hablo', 'hablas', 'hablamos', 'hablan'], correctOption: 2 },
                    { order: 3, questionText: '"Ayer yo ___ al mercado."', options: ['voy', 'fui', 'iba', 'iré'], correctOption: 1 },
                    { order: 4, questionText: 'El género de "la mesa":', options: ['Masculino', 'Femenino', 'Neutro', 'Ambos'], correctOption: 1 },
                    { order: 5, questionText: '¿Qué significa "el trabajo"?', options: ['Le travail', 'La maison', 'L\'école', 'Le temps'], correctOption: 0 },
                    { order: 6, questionText: '"Si ___ tiempo, estudiaría español."', options: ['tengo', 'tuve', 'tuviera', 'tendré'], correctOption: 2 },
                    { order: 7, questionText: 'El pretérito imperfecto de "comer" (yo):', options: ['comí', 'comía', 'como', 'comeré'], correctOption: 1 },
                    { order: 8, questionText: '"Me gusta ___ música."', options: ['el', 'la', 'lo', 'le'], correctOption: 1 },
                ],
            },
        },
    });
    console.log(\`  ✓ Placement test "\${placementEsp.title}" with 8 questions\`);

    // Italien Placement Test
    const placementIta = await prisma.placementTest.create({
        data: {
            title: 'Italiano Placement Test — A1 fino a B1',
            language: 'ITALIAN',
            isPublished: true,
            questions: {
                create: [
                    { order: 1, questionText: 'Come ti chiami?', options: ['Ho 20 anni.', 'Mi chiamo Ahmed.', 'Sono tunisino.', 'Sto bene.'], correctOption: 1 },
                    { order: 2, questionText: 'Il presente di "mangiare" (noi):', options: ['mangio', 'mangi', 'mangiamo', 'mangiano'], correctOption: 2 },
                    { order: 3, questionText: '"Ieri io ___ a scuola."', options: ['vado', 'andai', 'andavo', 'andrò'], correctOption: 1 },
                    { order: 4, questionText: 'Il genere di "il tavolo":', options: ['Maschile', 'Femminile', 'Neutro', 'Entrambi'], correctOption: 0 },
                    { order: 5, questionText: 'Cosa significa "la salute"?', options: ['La santé', 'L\'éducation', 'Le travail', 'La maison'], correctOption: 0 },
                    { order: 6, questionText: '"Se ___ tempo, studierei italiano."', options: ['ho', 'avevo', 'avessi', 'avrò'], correctOption: 2 },
                    { order: 7, questionText: 'L\'imperfetto di "essere" (io):', options: ['fui', 'ero', 'sono', 'sarò'], correctOption: 1 },
                    { order: 8, questionText: '"Mi piace ___ musica."', options: ['il', 'la', 'lo', 'le'], correctOption: 1 },
                ],
            },
        },
    });
    console.log(\`  ✓ Placement test "\${placementIta.title}" with 8 questions\`);
`;

insertAfter(`    console.log(\`  ✓ Placement test "\${placement.title}" with 10 questions\`);`, placementTests);

// ═══════════════════════════════════════════════
// 7. ADD AYA GAMIFICATION
// ═══════════════════════════════════════════════
const ayaGamif = `
    // Aya gamification
    await prisma.userGamification.upsert({
        where: { userId: stAya.id },
        update: {},
        create: {
            userId: stAya.id, totalXp: 1200, currentStreak: 8, longestStreak: 10,
            lastActiveDate: hoursAgo(6), lessonsCompleted: 15, coursesCompleted: 0, quizzesCompleted: 4,
        },
    });
    // Aya achievements
    for (const k of ['FIRST_LESSON', 'FIRST_QUIZ', 'STREAK_3', 'STREAK_7']) {
        const a = allAchievements.find((x: any) => x.key === k);
        if (a) await prisma.userAchievement.upsert({
            where: { userId_achievementId: { userId: stAya.id, achievementId: a.id } },
            update: {},
            create: { userId: stAya.id, achievementId: a.id },
        });
    }
`;

insertAfter(`    const totalUserAchievements = await prisma.userAchievement.count();`, ayaGamif);

// ═══════════════════════════════════════════════
// 8. UPDATE SUMMARY to include Aya
// ═══════════════════════════════════════════════
const oldSummary = `    console.log('👥 CLASSMATES       : yassine@ , mariem@ , nour@ , hamza@eduplus.tn / password123');`;
const newSummary = `    console.log('👥 CLASSMATES       : yassine@ , mariem@ , nour@ , hamza@eduplus.tn / password123');
    console.log('🌍 LANGUE STUDENT   : aya@eduplus.tn / password123');`;
replaceBlock(oldSummary, newSummary);

// Write back
fs.writeFileSync(seedPath, seed);
console.log('✅ Seed supplement merged successfully!');
console.log('Added: Collège & Primaire groups, 13 extra courses, 3 language placement tests, Aya data.');
