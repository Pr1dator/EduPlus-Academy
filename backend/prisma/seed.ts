/// <reference types="node" />
import 'dotenv/config';
import { PrismaClient, Role, CourseType, LessonType } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    const passwordHash = await bcrypt.hash('password123', 10);

    // ═══════════════════════════════════════════════
    // 1. ACADEMIC LEVELS
    // ═══════════════════════════════════════════════
    console.log('📚 Seeding academic levels...');
    const academicLevels = [
        { name: '1ère Primaire', order: 1, category: 'PRIMARY' },
        { name: '2ème Primaire', order: 2, category: 'PRIMARY' },
        { name: '3ème Primaire', order: 3, category: 'PRIMARY' },
        { name: '4ème Primaire', order: 4, category: 'PRIMARY' },
        { name: '5ème Primaire', order: 5, category: 'PRIMARY' },
        { name: '6ème Primaire', order: 6, category: 'PRIMARY' },
        { name: '7ème Base', order: 7, category: 'COLLÈGE' },
        { name: '8ème Base', order: 8, category: 'COLLÈGE' },
        { name: '9ème Base', order: 9, category: 'COLLÈGE' },
        { name: '1ère Secondaire', order: 10, category: 'SECOND' },
        { name: '2ème Secondaire', order: 11, category: 'SECOND' },
        { name: '3ème Secondaire', order: 12, category: 'SECOND' },
        { name: 'Bac', order: 13, category: 'SECOND' },
    ];

    const levelMap = new Map<string, any>();
    for (const levelData of academicLevels) {
        const level = await prisma.level.upsert({
            where: { name: levelData.name },
            update: { order: levelData.order, category: levelData.category },
            create: { name: levelData.name, order: levelData.order, category: levelData.category },
        });
        levelMap.set(level.name, level);
    }

    // ═══════════════════════════════════════════════
    // 2. PACKS (Academic + Languages)
    // ═══════════════════════════════════════════════
    console.log('📦 Seeding packs...');

    const subjectLists: Record<string, string[]> = {
        'PRIMARY': ['Arabe', 'Mathématiques', 'Sciences', 'Étude Islamique'],
        'COLLÈGE': ['Arabe', 'Mathématiques', 'Physique-Chimie', 'SVT', 'Histoire-Géo'],
        'SECOND': ['Arabe', 'Mathématiques', 'Physique-Chimie', 'SVT', 'Histoire-Géo', 'Philosophie', 'Informatique']
    };

    const iconMapping: Record<string, string> = {
        'Arabe': 'book-open', 'Mathématiques': 'brain', 'Sciences': 'microscope',
        'Étude Islamique': 'moon', 'Français': 'languages', 'Physique-Chimie': 'bolt',
        'SVT': 'dna', 'Histoire-Géo': 'globe', 'Anglais': 'languages',
        'Espagnol': 'languages', 'Allemand': 'languages', 'Italien': 'languages',
        'Philosophie': 'feather', 'Informatique': 'cpu'
    };

    const catOffset: Record<string, number> = { 'PRIMARY': 100, 'COLLÈGE': 200, 'SECOND': 300 };

    for (const [cat, subjects] of Object.entries(subjectLists)) {
        for (const subjectName of subjects) {
            const packId = catOffset[cat] + subjects.indexOf(subjectName);
            await prisma.pack.upsert({
                where: { id: packId },
                update: { name: subjectName, category: cat, price: 150.0, icon: iconMapping[subjectName] || 'book' },
                create: {
                    id: packId, name: subjectName, category: cat, hours: 40, price: 150.0,
                    icon: iconMapping[subjectName] || 'book',
                    description: `Cours de soutien intensif en ${subjectName} pour le cycle ${cat.toLowerCase()}.`
                }
            });
        }
    }

    console.log('🌐 Seeding language packs...');
    const langData = [
        { name: 'Anglais', id: 400 }, { name: 'Français', id: 401 },
        { name: 'Espagnol', id: 402 }, { name: 'Allemand', id: 403 }, { name: 'Italien', id: 404 },
    ];
    for (const lang of langData) {
        await prisma.pack.upsert({
            where: { id: lang.id },
            update: { name: `Pack ${lang.name}`, category: 'Language', icon: 'languages', price: 150.0 },
            create: {
                id: lang.id, name: `Pack ${lang.name}`, category: 'Language', hours: 30, price: 150.0,
                icon: 'languages', description: `Apprenez le ${lang.name} avec nos experts.`
            }
        });
    }

    // ═══════════════════════════════════════════════
    // 3. GROUPS (multiple levels, multiple groups)
    // ═══════════════════════════════════════════════
    console.log('🏫 Seeding groups...');
    const groupMap = new Map<string, any>();

    const groupsToCreate = [
        // 7ème: 2 groups (one full, one with space)
        { levelName: '7ème Base', name: 'G1', capacity: 10 },
        { levelName: '7ème Base', name: 'G2', capacity: 10 },
        // 8ème: 2 groups
        { levelName: '8ème Base', name: 'G1', capacity: 10 },
        { levelName: '8ème Base', name: 'G2', capacity: 10 },
        // 9ème: 1 group
        { levelName: '9ème Base', name: 'G1', capacity: 10 },
        // 1ère Sec: 1 group
        { levelName: '1ère Secondaire', name: 'G1', capacity: 10 },
        // Bac: 2 groups
        { levelName: 'Bac', name: 'G1', capacity: 10 },
        { levelName: 'Bac', name: 'G2', capacity: 10 },
        // 3ème Primaire: 1 group
        { levelName: '3ème Primaire', name: 'G1', capacity: 10 },
    ];

    for (const g of groupsToCreate) {
        const level = levelMap.get(g.levelName);
        if (!level) continue;
        const group = await prisma.group.upsert({
            where: { name_levelId: { name: g.name, levelId: level.id } },
            update: { capacity: g.capacity },
            create: { name: g.name, levelId: level.id, capacity: g.capacity },
        });
        groupMap.set(`${g.levelName}:${g.name}`, group);
    }

    // ═══════════════════════════════════════════════
    // 4. USERS (Admin, Trainers, Diverse Students)
    // ═══════════════════════════════════════════════
    console.log('👤 Seeding users...');

    // --- Admin ---
    await prisma.user.upsert({
        where: { email: 'admin@eduplus.tn' },
        update: {},
        create: { email: 'admin@eduplus.tn', password: passwordHash, fullName: 'System Admin', role: Role.ADMIN, isVerified: true },
    });

    // --- Trainers ---
    const trainerData = [
        { email: 'trainer1@eduplus.tn', fullName: 'Ahmed Ben Ali', bio: 'Expert en Mathématiques — 10 ans d\'expérience' },
        { email: 'trainer2@eduplus.tn', fullName: 'Sarah Mansour', bio: 'Spécialiste en langues anglaise et française' },
        { email: 'trainer3@eduplus.tn', fullName: 'Mehdi Chaouachi', bio: 'Professeur de Physique-Chimie et SVT' },
    ];
    for (const t of trainerData) {
        await prisma.user.upsert({
            where: { email: t.email },
            update: { fullName: t.fullName, bio: t.bio },
            create: { email: t.email, password: passwordHash, fullName: t.fullName, role: Role.TRAINER, isVerified: true, bio: t.bio },
        });
    }
    const trainer1 = await prisma.user.findUnique({ where: { email: 'trainer1@eduplus.tn' } });
    const trainer2 = await prisma.user.findUnique({ where: { email: 'trainer2@eduplus.tn' } });
    const trainer3 = await prisma.user.findUnique({ where: { email: 'trainer3@eduplus.tn' } });

    // --- Students ---
    // Mix of: Academic students in different levels, language-only students, both-goal students
    // With various subscription types (INDIVIDUAL/GROUP) and statuses (PENDING/PAID/ACTIVE)
    const level7 = levelMap.get('7ème Base');
    const level8 = levelMap.get('8ème Base');
    const level9 = levelMap.get('9ème Base');
    const sec1 = levelMap.get('1ère Secondaire');
    const bac = levelMap.get('Bac');
    const prim3 = levelMap.get('3ème Primaire');

    interface StudentSeed {
        email: string;
        fullName: string;
        studentGoal: string;
        selectedLevelId: number | null;
        groupKey: string | null;       // key in groupMap, e.g. "7ème Base:G1"
        subscriptions: { packId: number; type: 'GROUP' | 'INDIVIDUAL'; price: number; status: string }[];
        languageTests?: { language: string; score: number; assignedLevel: string }[];
    }

    const students: StudentSeed[] = [
        // ── 7ème Base Academic Students ──
        {
            email: 'yassine@eduplus.tn', fullName: 'Yassine Karray',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null, groupKey: '7ème Base:G1',
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },     // Arabe
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },     // Maths
            ]
        },
        {
            email: 'amine@eduplus.tn', fullName: 'Amine Bouaziz',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null, groupKey: '7ème Base:G1',
            subscriptions: [
                { packId: 201, type: 'INDIVIDUAL', price: 600, status: 'PAID' },   // Maths Individuel
                { packId: 202, type: 'GROUP', price: 150, status: 'PENDING' },     // Physique-Chimie
            ]
        },
        {
            email: 'salma@eduplus.tn', fullName: 'Salma Trabelsi',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null, groupKey: '7ème Base:G2',
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },

        // ── 8ème Base Academic Students ──
        {
            email: 'nour@eduplus.tn', fullName: 'Nour Ben Salah',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null, groupKey: '8ème Base:G1',
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 203, type: 'GROUP', price: 150, status: 'PAID' },        // SVT
            ]
        },
        {
            email: 'omar@eduplus.tn', fullName: 'Omar Hammami',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null, groupKey: '8ème Base:G1',
            subscriptions: [
                { packId: 202, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' },
            ]
        },
        {
            email: 'rania@eduplus.tn', fullName: 'Rania Sfar',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null, groupKey: null, // Not yet assigned!
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'PENDING' },
            ]
        },

        // ── 9ème Base ──
        {
            email: 'adam@eduplus.tn', fullName: 'Adam Jebali',
            studentGoal: 'ACADEMIC', selectedLevelId: level9?.id || null, groupKey: '9ème Base:G1',
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 202, type: 'GROUP', price: 150, status: 'PAID' },
            ]
        },

        // ── 1ère Secondaire ──
        {
            email: 'lina@eduplus.tn', fullName: 'Lina Gueddiche',
            studentGoal: 'ACADEMIC', selectedLevelId: sec1?.id || null, groupKey: '1ère Secondaire:G1',
            subscriptions: [
                { packId: 301, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' }, // Maths Individuel
                { packId: 302, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },

        // ── Bac Students ──
        {
            email: 'khalil@eduplus.tn', fullName: 'Khalil Belhaj',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null, groupKey: 'Bac:G1',
            subscriptions: [
                { packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 302, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 305, type: 'GROUP', price: 150, status: 'PAID' },       // Philosophie
            ]
        },
        {
            email: 'ines@eduplus.tn', fullName: 'Ines Mzoughi',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null, groupKey: 'Bac:G2',
            subscriptions: [
                { packId: 306, type: 'INDIVIDUAL', price: 600, status: 'PENDING' }, // Informatique
            ]
        },

        // ── Primaire ──
        {
            email: 'ayoub@eduplus.tn', fullName: 'Ayoub Belkhir',
            studentGoal: 'ACADEMIC', selectedLevelId: prim3?.id || null, groupKey: '3ème Primaire:G1',
            subscriptions: [
                { packId: 100, type: 'GROUP', price: 150, status: 'ACTIVE' },      // Arabe
                { packId: 101, type: 'GROUP', price: 150, status: 'ACTIVE' },      // Maths
            ]
        },

        // ══════════════════════════════════
        // LANGUAGE-ONLY STUDENTS 🌍
        // ══════════════════════════════════
        {
            email: 'mariem@eduplus.tn', fullName: 'Mariem Chaabane',
            studentGoal: 'LANGUAGES', selectedLevelId: null, groupKey: null,
            subscriptions: [
                { packId: 400, type: 'GROUP', price: 150, status: 'ACTIVE' },      // Anglais
                { packId: 401, type: 'GROUP', price: 150, status: 'PAID' },        // Français
            ],
            languageTests: [
                { language: 'ENGLISH', score: 72, assignedLevel: 'B1' },
                { language: 'FRENCH', score: 45, assignedLevel: 'A2' },
            ]
        },
        {
            email: 'wael@eduplus.tn', fullName: 'Wael Guesmi',
            studentGoal: 'LANGUAGES', selectedLevelId: null, groupKey: null,
            subscriptions: [
                { packId: 400, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' }, // Anglais Individuel
            ],
            languageTests: [
                { language: 'ENGLISH', score: 88, assignedLevel: 'B2' },
            ]
        },
        {
            email: 'hana@eduplus.tn', fullName: 'Hana Ferjani',
            studentGoal: 'LANGUAGES', selectedLevelId: null, groupKey: null,
            subscriptions: [
                { packId: 402, type: 'GROUP', price: 150, status: 'PENDING' },     // Espagnol
                { packId: 403, type: 'GROUP', price: 150, status: 'PENDING' },     // Allemand
            ],
            languageTests: []
        },

        // ══════════════════════════════════
        // BOTH-GOAL STUDENTS 🎓🌍
        // ══════════════════════════════════
        {
            email: 'sami@eduplus.tn', fullName: 'Sami Touati',
            studentGoal: 'BOTH', selectedLevelId: level8?.id || null, groupKey: '8ème Base:G2',
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },      // Maths (Collège)
                { packId: 400, type: 'INDIVIDUAL', price: 600, status: 'PAID' },   // Anglais Individuel
            ],
            languageTests: [
                { language: 'ENGLISH', score: 65, assignedLevel: 'B1' },
            ]
        },
        {
            email: 'yasmine@eduplus.tn', fullName: 'Yasmine Dridi',
            studentGoal: 'BOTH', selectedLevelId: bac?.id || null, groupKey: 'Bac:G1',
            subscriptions: [
                { packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' },      // Maths
                { packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' },      // Français
            ],
            languageTests: [
                { language: 'FRENCH', score: 91, assignedLevel: 'C1' },
            ]
        },
    ];

    for (const s of students) {
        const groupObj = s.groupKey ? groupMap.get(s.groupKey) : null;

        const user = await prisma.user.upsert({
            where: { email: s.email },
            update: {
                fullName: s.fullName,
                studentGoal: s.studentGoal,
                selectedLevelId: s.selectedLevelId,
            },
            create: {
                email: s.email,
                password: passwordHash,
                fullName: s.fullName,
                role: Role.STUDENT,
                studentGoal: s.studentGoal,
                selectedLevelId: s.selectedLevelId,
                isVerified: true,
                groups: groupObj ? { connect: [{ id: groupObj.id }] } : undefined,
            },
        });

        // If user already existed, ensure group connection
        if (groupObj) {
            await prisma.user.update({
                where: { id: user.id },
                data: { groups: { connect: [{ id: groupObj.id }] } }
            });
        }

        // Update group currentCount
        if (groupObj) {
            const count = await prisma.user.count({
                where: { groups: { some: { id: groupObj.id } } }
            });
            await prisma.group.update({
                where: { id: groupObj.id },
                data: { currentCount: count }
            });
        }

        // Subscriptions
        for (const sub of s.subscriptions) {
            const existing = await prisma.userSubscription.findFirst({
                where: { userId: user.id, packId: sub.packId }
            });
            if (!existing) {
                await prisma.userSubscription.create({
                    data: {
                        userId: user.id,
                        packId: sub.packId,
                        type: sub.type as any,
                        price: sub.price,
                        status: sub.status,
                    }
                });
            }
        }

        // Language Tests
        if (s.languageTests) {
            for (const test of s.languageTests) {
                const existingTest = await prisma.languageTestResult.findFirst({
                    where: { userId: user.id, language: test.language }
                });
                if (!existingTest) {
                    await prisma.languageTestResult.create({
                        data: {
                            userId: user.id,
                            language: test.language,
                            score: test.score,
                            assignedLevel: test.assignedLevel,
                            verifiedAt: new Date(),
                        }
                    });
                }
            }
        }
    }

    console.log(`✅ Seeded ${students.length} students with subscriptions & test data`);

    // ═══════════════════════════════════════════════
    // 5. TRAINER SPECIALIZATIONS
    // ═══════════════════════════════════════════════
    console.log('🎯 Seeding trainer specializations...');

    const specData = [
        // Trainer1 (Ahmed) → Math expert for 7ème & 8ème
        { trainer: trainer1, subject: 'Mathématiques', groups: ['7ème Base:G1', '7ème Base:G2', '8ème Base:G1'] },
        // Trainer2 (Sarah) → Language specialist
        { trainer: trainer2, language: 'Anglais', languageLevel: 'INTERMEDIATE' as any },
        { trainer: trainer2, language: 'Français', languageLevel: 'ADVANCED' as any },
        // Trainer3 (Mehdi) → Physique-Chimie for 8ème & 9ème
        { trainer: trainer3, subject: 'Physique-Chimie', groups: ['8ème Base:G1', '9ème Base:G1'] },
        { trainer: trainer3, subject: 'SVT', groups: ['8ème Base:G1'] },
    ];

    for (const spec of specData) {
        if (!spec.trainer) continue;

        const existing = await prisma.trainerSpecialization.findFirst({
            where: {
                trainerId: spec.trainer.id,
                subject: (spec as any).subject || null,
                language: (spec as any).language || null,
                languageLevel: (spec as any).languageLevel || null,
            }
        });

        const groupConnections = (spec as any).groups?.map((key: string) => {
            const g = groupMap.get(key);
            return g ? { id: g.id } : null;
        }).filter(Boolean) || [];

        if (!existing) {
            await prisma.trainerSpecialization.create({
                data: {
                    trainerId: spec.trainer.id,
                    subject: (spec as any).subject || null,
                    language: (spec as any).language || null,
                    languageLevel: (spec as any).languageLevel || null,
                    groups: groupConnections.length > 0 ? { connect: groupConnections } : undefined,
                }
            });
        } else if (groupConnections.length > 0) {
            await prisma.trainerSpecialization.update({
                where: { id: existing.id },
                data: { groups: { connect: groupConnections } }
            });
        }
    }

    // ═══════════════════════════════════════════════
    // 6. SAMPLE COURSES
    // ═══════════════════════════════════════════════
    console.log('📖 Seeding sample courses...');

    if (trainer1) {
        const existingCourse = await prisma.course.findFirst({
            where: { authorId: trainer1.id, title: 'Les Équations du 1er Degré' }
        });
        if (!existingCourse) {
            const group7g1 = groupMap.get('7ème Base:G1');
            await prisma.course.create({
                data: {
                    title: 'Les Équations du 1er Degré',
                    description: 'Découvrez les bases des équations algébriques avec des exercices pratiques.',
                    published: true,
                    authorId: trainer1.id,
                    levelId: level7?.id,
                    type: 'CLASS' as CourseType,
                    packId: 201,
                    groups: group7g1 ? { connect: [{ id: group7g1.id }] } : undefined,
                    modules: {
                        create: [
                            {
                                title: 'Module 1', order: 1,
                                lessons: {
                                    create: [
                                        { title: 'Introduction aux Variables', type: 'TEXT' as LessonType, content: 'Les variables sont des symboles...', order: 1 },
                                        { title: 'Résolution Pas à Pas', type: 'TEXT' as LessonType, content: 'Étape 1: Isoler la variable...', order: 2 },
                                    ]
                                }
                            }
                        ]
                    }
                }
            });
        }
    }

    if (trainer3) {
        const existingCourse = await prisma.course.findFirst({
            where: { authorId: trainer3.id, title: 'Forces et Mouvements' }
        });
        if (!existingCourse) {
            await prisma.course.create({
                data: {
                    title: 'Forces et Mouvements',
                    description: 'Comprendre les lois de Newton et leurs applications.',
                    published: true,
                    authorId: trainer3.id,
                    levelId: level8?.id,
                    type: 'CLASS' as CourseType,
                    packId: 202,
                    modules: {
                        create: [
                            {
                                title: 'Module 1', order: 1,
                                lessons: {
                                    create: [
                                        { title: 'Les 3 Lois de Newton', type: 'TEXT' as LessonType, content: 'Première loi: principe d\'inertie...', order: 1 },
                                    ]
                                }
                            }
                        ]
                    }
                }
            });
        }
    }

    if (trainer2) {
        const existingCourse = await prisma.course.findFirst({
            where: { authorId: trainer2.id, title: 'English Basics — Level A2' }
        });
        if (!existingCourse) {
            await prisma.course.create({
                data: {
                    title: 'English Basics — Level A2',
                    description: 'Build your English foundation with grammar, vocabulary, and speaking.',
                    published: true,
                    authorId: trainer2.id,
                    type: 'LANGUAGE' as CourseType,
                    category: 'Langues',
                    language: 'Anglais',
                    languageLevel: 'BEGINNER',
                    packId: 400,
                    modules: {
                        create: [
                            {
                                title: 'Module 1', order: 1,
                                lessons: {
                                    create: [
                                        { title: 'Present Simple & Continuous', type: 'TEXT' as LessonType, content: 'The present simple is used for habits...', order: 1 },
                                        { title: 'Everyday Vocabulary', type: 'TEXT' as LessonType, content: 'Common words for daily conversations...', order: 2 },
                                    ]
                                }
                            }
                        ]
                    }
                }
            });
        }
    }

    console.log('');
    console.log('════════════════════════════════════════');
    console.log('🌿 Seeding complete!');
    console.log('════════════════════════════════════════');
    console.log('');
    console.log('📊 Summary:');
    console.log(`   Levels: ${academicLevels.length}`);
    console.log(`   Groups: ${groupsToCreate.length}`);
    console.log(`   Trainers: ${trainerData.length}`);
    console.log(`   Students: ${students.length}`);
    console.log(`     ↳ Academic: ${students.filter(s => s.studentGoal === 'ACADEMIC').length}`);
    console.log(`     ↳ Languages: ${students.filter(s => s.studentGoal === 'LANGUAGES').length}`);
    console.log(`     ↳ Both: ${students.filter(s => s.studentGoal === 'BOTH').length}`);
    console.log(`   Subscriptions: ${students.reduce((sum, s) => sum + s.subscriptions.length, 0)}`);
    console.log(`     ↳ GROUP: ${students.reduce((sum, s) => sum + s.subscriptions.filter(sub => sub.type === 'GROUP').length, 0)}`);
    console.log(`     ↳ INDIVIDUAL: ${students.reduce((sum, s) => sum + s.subscriptions.filter(sub => sub.type === 'INDIVIDUAL').length, 0)}`);
    console.log(`     ↳ ACTIVE: ${students.reduce((sum, s) => sum + s.subscriptions.filter(sub => sub.status === 'ACTIVE').length, 0)}`);
    console.log(`     ↳ PAID: ${students.reduce((sum, s) => sum + s.subscriptions.filter(sub => sub.status === 'PAID').length, 0)}`);
    console.log(`     ↳ PENDING: ${students.reduce((sum, s) => sum + s.subscriptions.filter(sub => sub.status === 'PENDING').length, 0)}`);
    console.log(`   Courses: 3 (Math, Physique, English)`);
    console.log('');
    console.log('🔑 All passwords: password123');
    console.log('   Admin:    admin@eduplus.tn');
    console.log('   Trainers: trainer1/2/3@eduplus.tn');
    console.log('   Students: yassine/amine/salma/nour/omar/rania/adam/lina/khalil/ines/ayoub/mariem/wael/hana/sami/yasmine@eduplus.tn');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
