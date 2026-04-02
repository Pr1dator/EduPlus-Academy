/// <reference types="node" />
import 'dotenv/config';
import { PrismaClient, Role, CourseType, LessonType, LanguageLevel } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool as any);
const prisma = new PrismaClient({ adapter });

async function main() {
    const passwordHash = await bcrypt.hash('password123', 10);
    const now = new Date();
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);
    const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600000);
    const hoursFromNow = (h: number) => new Date(now.getTime() + h * 3600000);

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
        // Language Levels
        { name: 'Anglais A1', order: 20, category: 'Language' },
        { name: 'Anglais A2', order: 21, category: 'Language' },
        { name: 'Anglais B1', order: 22, category: 'Language' },
        { name: 'Anglais B2', order: 23, category: 'Language' },
        { name: 'Anglais C1', order: 24, category: 'Language' },
        { name: 'Anglais C2', order: 25, category: 'Language' },
        { name: 'Français A1', order: 30, category: 'Language' },
        { name: 'Français A2', order: 31, category: 'Language' },
        { name: 'Français B1', order: 32, category: 'Language' },
        { name: 'Français B2', order: 33, category: 'Language' },
        { name: 'Français C1', order: 34, category: 'Language' },
        { name: 'Français C2', order: 35, category: 'Language' },
        { name: 'Italien A1', order: 40, category: 'Language' },
        { name: 'Italien A2', order: 41, category: 'Language' },
        { name: 'Italien B1', order: 42, category: 'Language' },
        { name: 'Italien B2', order: 43, category: 'Language' },
        { name: 'Italien C1', order: 44, category: 'Language' },
        { name: 'Italien C2', order: 45, category: 'Language' },
        { name: 'Allemand A1', order: 50, category: 'Language' },
        { name: 'Allemand A2', order: 51, category: 'Language' },
        { name: 'Allemand B1', order: 52, category: 'Language' },
        { name: 'Allemand B2', order: 53, category: 'Language' },
        { name: 'Allemand C1', order: 54, category: 'Language' },
        { name: 'Allemand C2', order: 55, category: 'Language' },
        { name: 'Espagnol A1', order: 60, category: 'Language' },
        { name: 'Espagnol A2', order: 61, category: 'Language' },
        { name: 'Espagnol B1', order: 62, category: 'Language' },
        { name: 'Espagnol B2', order: 63, category: 'Language' },
        { name: 'Espagnol C1', order: 64, category: 'Language' },
        { name: 'Espagnol C2', order: 65, category: 'Language' },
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
        { levelName: '3ème Primaire', name: 'G1', capacity: 10, packId: 101 },
        { levelName: '7ème Base', name: 'G1', capacity: 10, packId: 201 },
        { levelName: '7ème Base', name: 'G2', capacity: 10, packId: 200 },
        { levelName: '8ème Base', name: 'G1', capacity: 10, packId: 201 },
        { levelName: '8ème Base', name: 'G2', capacity: 10, packId: 200 },
        { levelName: '9ème Base', name: 'G1', capacity: 10, packId: 201 },
        { levelName: '1ère Secondaire', name: 'G1', capacity: 10, packId: 301 },
        { levelName: 'Bac', name: 'G1', capacity: 10, packId: 301 },
        { levelName: 'Bac', name: 'G2', capacity: 10, packId: 305 },
        // Language groups
        { levelName: 'Anglais B1', name: 'G1', capacity: 10, packId: 400 },
        { levelName: 'Anglais B2', name: 'G1', capacity: 10, packId: 400 },
        { levelName: 'Français A2', name: 'G1', capacity: 10, packId: 401 },
        { levelName: 'Français C1', name: 'G1', capacity: 10, packId: 401 },
    ];

    for (const g of groupsToCreate) {
        const level = levelMap.get(g.levelName);
        if (!level) continue;
        const group = await prisma.group.upsert({
            where: { name_levelId_packId: { name: g.name, levelId: level.id, packId: g.packId } },
            update: { capacity: g.capacity },
            create: { name: g.name, levelId: level.id, capacity: g.capacity, packId: g.packId },
        });
        groupMap.set(`${g.levelName}:${g.name}:${g.packId}`, group);
    }

    // ═══════════════════════════════════════════════
    // 4. USERS (Admin, Trainers, Diverse Students)
    // ═══════════════════════════════════════════════
    console.log('👤 Seeding users...');

    // --- Admin ---
    const admin = await prisma.user.upsert({
        where: { email: 'admin@eduplus.tn' },
        update: {},
        create: {
            email: 'admin@eduplus.tn', password: passwordHash, fullName: 'System Admin',
            role: Role.ADMIN, isVerified: true, isPaymentVerified: true,
            phone: '+216 40 507 793', bio: 'Administrateur principal de la plateforme EduPlus Academy.'
        },
    });

    // --- Trainers ---
    const trainerData = [
        { email: 'trainer1@eduplus.tn', fullName: 'Ahmed Ben Ali', bio: 'Expert en Mathématiques — 10 ans d\'expérience dans l\'enseignement des cycles collège et secondaire.', phone: '+216 22 111 111' },
        { email: 'trainer2@eduplus.tn', fullName: 'Sarah Mansour', bio: 'Spécialiste en langues anglaise et française. Certifiée TEFL et DELF C2.', phone: '+216 22 222 222' },
        { email: 'trainer3@eduplus.tn', fullName: 'Mehdi Chaouachi', bio: 'Professeur de Physique-Chimie et SVT. Ingénieur de formation.', phone: '+216 22 333 333' },
        { email: 'trainer4@eduplus.tn', fullName: 'Fatma Gharbi', bio: 'Enseignante d\'Arabe et d\'Études Islamiques — spécialiste cycle primaire.', phone: '+216 22 444 444' },
    ];
    for (const t of trainerData) {
        await prisma.user.upsert({
            where: { email: t.email },
            update: { fullName: t.fullName, bio: t.bio, phone: t.phone },
            create: { email: t.email, password: passwordHash, fullName: t.fullName, role: Role.TRAINER, isVerified: true, isPaymentVerified: true, bio: t.bio, phone: t.phone },
        });
    }
    const trainer1 = await prisma.user.findUnique({ where: { email: 'trainer1@eduplus.tn' } });
    const trainer2 = await prisma.user.findUnique({ where: { email: 'trainer2@eduplus.tn' } });
    const trainer3 = await prisma.user.findUnique({ where: { email: 'trainer3@eduplus.tn' } });
    const trainer4 = await prisma.user.findUnique({ where: { email: 'trainer4@eduplus.tn' } });

    // --- Students ---
    const level7 = levelMap.get('7ème Base');
    const level8 = levelMap.get('8ème Base');
    const level9 = levelMap.get('9ème Base');
    const sec1 = levelMap.get('1ère Secondaire');
    const bac = levelMap.get('Bac');
    const prim3 = levelMap.get('3ème Primaire');

    interface StudentSeed {
        email: string;
        fullName: string;
        phone: string;
        studentGoal: string;
        selectedLevelId: number | null;
        isVerified: boolean;
        isPaymentVerified: boolean;
        groupKeys: string[];  // keys in groupMap
        subscriptions: { packId: number; type: 'GROUP' | 'INDIVIDUAL'; price: number; status: string }[];
        languageTests?: { language: string; score: number; assignedLevel: string }[];
    }

    const students: StudentSeed[] = [
        // ══════════════════════════════════
        // VERIFIED & ACTIVE ACADEMIC STUDENTS
        // ══════════════════════════════════
        {
            email: 'yassine@eduplus.tn', fullName: 'Yassine Karray', phone: '+216 55 001 001',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:201', '7ème Base:G2:200'],
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'amine@eduplus.tn', fullName: 'Amine Bouaziz', phone: '+216 55 002 002',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:201'],
            subscriptions: [
                { packId: 201, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' },
                { packId: 202, type: 'GROUP', price: 150, status: 'PENDING' },
            ]
        },
        {
            email: 'salma@eduplus.tn', fullName: 'Salma Trabelsi', phone: '+216 55 003 003',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G2:200'],
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'nour@eduplus.tn', fullName: 'Nour Ben Salah', phone: '+216 55 004 004',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['8ème Base:G1:201'],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 203, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'omar@eduplus.tn', fullName: 'Omar Hammami', phone: '+216 55 005 005',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['8ème Base:G1:201'],
            subscriptions: [
                { packId: 202, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' },
            ]
        },
        {
            email: 'adam@eduplus.tn', fullName: 'Adam Jebali', phone: '+216 55 006 006',
            studentGoal: 'ACADEMIC', selectedLevelId: level9?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['9ème Base:G1:201'],
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 202, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'lina@eduplus.tn', fullName: 'Lina Gueddiche', phone: '+216 55 007 007',
            studentGoal: 'ACADEMIC', selectedLevelId: sec1?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['1ère Secondaire:G1:301'],
            subscriptions: [
                { packId: 301, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' },
                { packId: 302, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'khalil@eduplus.tn', fullName: 'Khalil Belhaj', phone: '+216 55 008 008',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Bac:G1:301'],
            subscriptions: [
                { packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 302, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 305, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'yasmine@eduplus.tn', fullName: 'Yasmine Dridi', phone: '+216 55 009 009',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Bac:G1:301'],
            subscriptions: [
                { packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [
                { language: 'FRENCH', score: 91, assignedLevel: 'C1' },
            ]
        },
        {
            email: 'ayoub@eduplus.tn', fullName: 'Ayoub Belkhir', phone: '+216 55 010 010',
            studentGoal: 'ACADEMIC', selectedLevelId: prim3?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['3ème Primaire:G1:101'],
            subscriptions: [
                { packId: 100, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 101, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },

        // ══════════════════════════════════
        // LANGUAGE-ONLY STUDENTS 🌍
        // ══════════════════════════════════
        {
            email: 'mariem@eduplus.tn', fullName: 'Mariem Chaabane', phone: '+216 55 011 011',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Anglais B1:G1:400', 'Français A2:G1:401'],
            subscriptions: [
                { packId: 400, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [
                { language: 'ENGLISH', score: 72, assignedLevel: 'B1' },
                { language: 'FRENCH', score: 45, assignedLevel: 'A2' },
            ]
        },
        {
            email: 'wael@eduplus.tn', fullName: 'Wael Guesmi', phone: '+216 55 012 012',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Anglais B2:G1:400'],
            subscriptions: [
                { packId: 400, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' },
            ],
            languageTests: [
                { language: 'ENGLISH', score: 88, assignedLevel: 'B2' },
            ]
        },
        {
            email: 'sami@eduplus.tn', fullName: 'Sami Touati', phone: '+216 55 013 013',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['8ème Base:G2:200', 'Anglais B1:G1:400'],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 400, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' },
            ],
            languageTests: [
                { language: 'ENGLISH', score: 65, assignedLevel: 'B1' },
            ]
        },

        // ══════════════════════════════════
        // PENDING / UNVERIFIED STUDENTS (edge cases)
        // ══════════════════════════════════
        {
            email: 'rania@eduplus.tn', fullName: 'Rania Sfar', phone: '+216 55 014 014',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: false, // Payment not verified yet
            groupKeys: [],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'PENDING' },
            ]
        },
        {
            email: 'ines@eduplus.tn', fullName: 'Ines Mzoughi', phone: '+216 55 015 015',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: false, isPaymentVerified: false, // Not verified at all
            groupKeys: [],
            subscriptions: [
                { packId: 306, type: 'INDIVIDUAL', price: 600, status: 'PENDING' },
            ]
        },
        {
            email: 'hana@eduplus.tn', fullName: 'Hana Ferjani', phone: '+216 55 016 016',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: [],
            subscriptions: [
                { packId: 402, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 403, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [] // Still needs placement test!
        },
        // Extra students for richer group data
        {
            email: 'ali@eduplus.tn', fullName: 'Ali Hamdi', phone: '+216 55 017 017',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:201'],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'rim@eduplus.tn', fullName: 'Rim Maalej', phone: '+216 55 018 018',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:201', '7ème Base:G2:200'],
            subscriptions: [
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'mehdi.student@eduplus.tn', fullName: 'Mehdi Riahi', phone: '+216 55 019 019',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Bac:G2:305'],
            subscriptions: [
                { packId: 305, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ]
        },
        {
            email: 'amira@eduplus.tn', fullName: 'Amira Souissi', phone: '+216 55 020 020',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Français C1:G1:401'],
            subscriptions: [
                { packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [
                { language: 'FRENCH', score: 93, assignedLevel: 'C1' },
            ]
        },
    ];

    const userMap = new Map<string, any>();
    userMap.set('admin@eduplus.tn', admin);
    if (trainer1) userMap.set('trainer1@eduplus.tn', trainer1);
    if (trainer2) userMap.set('trainer2@eduplus.tn', trainer2);
    if (trainer3) userMap.set('trainer3@eduplus.tn', trainer3);
    if (trainer4) userMap.set('trainer4@eduplus.tn', trainer4);

    for (const s of students) {
        const groupObjs = s.groupKeys
            .map(k => groupMap.get(k))
            .filter(Boolean);

        const user = await prisma.user.upsert({
            where: { email: s.email },
            update: {
                fullName: s.fullName,
                studentGoal: s.studentGoal,
                selectedLevelId: s.selectedLevelId,
                isVerified: s.isVerified,
                isPaymentVerified: s.isPaymentVerified,
                phone: s.phone,
            },
            create: {
                email: s.email,
                password: passwordHash,
                fullName: s.fullName,
                role: Role.STUDENT,
                studentGoal: s.studentGoal,
                selectedLevelId: s.selectedLevelId,
                isVerified: s.isVerified,
                isPaymentVerified: s.isPaymentVerified,
                phone: s.phone,
                groups: groupObjs.length > 0 ? { connect: groupObjs.map((g: any) => ({ id: g.id })) } : undefined,
            },
        });

        userMap.set(s.email, user);

        // Ensure group connections for existing users
        if (groupObjs.length > 0) {
            await prisma.user.update({
                where: { id: user.id },
                data: { groups: { connect: groupObjs.map((g: any) => ({ id: g.id })) } }
            });
        }

        // Update group currentCount
        for (const g of groupObjs) {
            const count = await prisma.user.count({
                where: { groups: { some: { id: g.id } } }
            });
            await prisma.group.update({
                where: { id: g.id },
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
                            verifiedAt: daysAgo(Math.floor(Math.random() * 30)),
                        }
                    });
                }
            }
        }
    }

    console.log(`✅ Seeded ${students.length} students`);

    // ═══════════════════════════════════════════════
    // 5. TRAINER SPECIALIZATIONS
    // ═══════════════════════════════════════════════
    console.log('🎯 Seeding trainer specializations...');

    const specData = [
        // Trainer1 (Ahmed) → Math expert for 7ème, 8ème, 9ème, 1ère Sec, Bac
        { trainer: trainer1, subject: 'Mathématiques', groups: ['7ème Base:G1:201', '8ème Base:G1:201', '9ème Base:G1:201', '1ère Secondaire:G1:301', 'Bac:G1:301'] },
        // Trainer2 (Sarah) → Language specialist
        { trainer: trainer2, language: 'Anglais', languageLevel: LanguageLevel.B1, groups: ['Anglais B1:G1:400'] },
        { trainer: trainer2, language: 'Anglais', languageLevel: LanguageLevel.B2, groups: ['Anglais B2:G1:400'] },
        { trainer: trainer2, language: 'Français', languageLevel: LanguageLevel.A2, groups: ['Français A2:G1:401'] },
        { trainer: trainer2, language: 'Français', languageLevel: LanguageLevel.C1, groups: ['Français C1:G1:401'] },
        // Trainer3 (Mehdi) → Physique-Chimie & SVT
        { trainer: trainer3, subject: 'Physique-Chimie', groups: ['8ème Base:G1:201', '9ème Base:G1:201'] },
        { trainer: trainer3, subject: 'SVT', groups: ['8ème Base:G1:201'] },
        // Trainer4 (Fatma) → Arabe + Primaire
        { trainer: trainer4, subject: 'Arabe', groups: ['7ème Base:G2:200', '8ème Base:G2:200', '3ème Primaire:G1:101'] },
        // Bac philosophy
        { trainer: trainer3, subject: 'Philosophie', groups: ['Bac:G2:305'] },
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

        const groupConnections = ((spec as any).groups || []).map((key: string) => {
            const g = groupMap.get(key);
            return g ? { id: g.id } : null;
        }).filter(Boolean);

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
    // 6. COURSES (Rich content with diverse lesson types)
    // ═══════════════════════════════════════════════
    console.log('📖 Seeding courses...');
    const courseMap = new Map<string, any>();

    // Helper to create a course if it doesn't exist
    const createCourseIfNotExists = async (data: any) => {
        const existing = await prisma.course.findFirst({
            where: { authorId: data.authorId, title: data.title }
        });
        if (existing) {
            courseMap.set(data.title, existing);
            return existing;
        }
        const course = await prisma.course.create({ data });
        courseMap.set(data.title, course);
        return course;
    };

    // --- Trainer1 (Ahmed): Math courses ---
    if (trainer1) {
        const group7g1 = groupMap.get('7ème Base:G1:201');
        const group8g1 = groupMap.get('8ème Base:G1:201');
        const group9g1 = groupMap.get('9ème Base:G1:201');
        const groupBacG1 = groupMap.get('Bac:G1:301');

        await createCourseIfNotExists({
            title: 'Les Équations du 1er Degré',
            description: 'Découvrez les bases des équations algébriques avec des exercices pratiques et des vidéos explicatives.',
            published: true,
            authorId: trainer1.id,
            levelId: level7?.id,
            type: 'CLASS' as CourseType,
            category: 'COLLÈGE',
            subject: 'Mathématiques',
            packId: 201,
            groups: group7g1 ? { connect: [{ id: group7g1.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'Introduction aux Équations', order: 1,
                        lessons: {
                            create: [
                                { title: 'Qu\'est-ce qu\'une équation ?', type: 'TEXT' as LessonType, content: 'Une équation est une égalité mathématique contenant une ou plusieurs inconnues. Par exemple, l\'équation 2x + 3 = 7 signifie que nous cherchons la valeur de x qui rend cette égalité vraie.\n\n## Vocabulaire de base\n- **Inconnue** : la valeur que l\'on cherche (souvent notée x)\n- **Membre gauche** : la partie à gauche du signe =\n- **Membre droit** : la partie à droite du signe =\n- **Solution** : la valeur qui vérifie l\'équation', order: 1 },
                                { title: 'Les Variables et Constantes', type: 'TEXT' as LessonType, content: 'Dans une expression algébrique :\n- Les **variables** sont des lettres représentant des nombres inconnus\n- Les **constantes** sont des nombres fixés\n\nExemple : dans 3x + 5, le nombre 3 est le coefficient, x est la variable, et 5 est la constante.', order: 2 },
                                { title: 'Exercices Guidés — Niveau 1', type: 'TEXT' as LessonType, content: '**Exercice 1:** Résoudre x + 4 = 9\n\n**Solution:** x = 9 - 4 = 5\n\n**Exercice 2:** Résoudre 2x = 10\n\n**Solution:** x = 10 / 2 = 5\n\n**Exercice 3:** Résoudre 3x - 2 = 7\n\n**Solution:** 3x = 7 + 2 = 9, donc x = 3', order: 3 },
                            ]
                        }
                    },
                    {
                        title: 'Résolution Avancée', order: 2,
                        lessons: {
                            create: [
                                { title: 'Résolution pas à pas', type: 'TEXT' as LessonType, content: '# Méthode de résolution\n\n1. **Développer** les expressions si nécessaire\n2. **Regrouper** les termes en x d\'un côté\n3. **Regrouper** les constantes de l\'autre côté\n4. **Isoler** x en divisant\n\n## Exemple détaillé\n\n2(x + 3) = 4x - 2\n\n→ 2x + 6 = 4x - 2\n→ 6 + 2 = 4x - 2x\n→ 8 = 2x\n→ x = 4', order: 1 },
                                { title: 'Problèmes Contextuels', type: 'TEXT' as LessonType, content: '# Mise en Équation\n\n**Problème :** Ahmed a 3 ans de plus que Sara. La somme de leurs âges est 25 ans. Quel est l\'âge de chacun ?\n\n**Mise en équation :** Soit x l\'âge de Sara. Ahmed a x + 3 ans.\nx + (x + 3) = 25\n2x + 3 = 25\n2x = 22\nx = 11\n\nSara a 11 ans, Ahmed a 14 ans.', order: 2 },
                            ]
                        }
                    },
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Géométrie dans l\'Espace — 8ème',
            description: 'Angles, triangles, parallélisme et perpendiculaire. Cours complet avec illustrations.',
            published: true,
            authorId: trainer1.id,
            levelId: level8?.id,
            type: 'CLASS' as CourseType,
            category: 'COLLÈGE',
            subject: 'Mathématiques',
            packId: 201,
            groups: group8g1 ? { connect: [{ id: group8g1.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'Les Angles', order: 1,
                        lessons: {
                            create: [
                                { title: 'Types d\'angles', type: 'TEXT' as LessonType, content: '# Classification des angles\n\n- **Angle aigu** : entre 0° et 90°\n- **Angle droit** : exactement 90°\n- **Angle obtus** : entre 90° et 180°\n- **Angle plat** : exactement 180°\n\n## Angles complémentaires et supplémentaires\n- Deux angles sont **complémentaires** si leur somme = 90°\n- Deux angles sont **supplémentaires** si leur somme = 180°', order: 1 },
                                { title: 'Angles et Droites Parallèles', type: 'TEXT' as LessonType, content: 'Quand une sécante coupe deux droites parallèles :\n- Les **angles alternes-internes** sont égaux\n- Les **angles correspondants** sont égaux\n- Les **angles co-internes** sont supplémentaires', order: 2 },
                            ]
                        }
                    },
                    {
                        title: 'Les Triangles', order: 2,
                        lessons: {
                            create: [
                                { title: 'Propriétés des Triangles', type: 'TEXT' as LessonType, content: '# Somme des angles d\'un triangle\n\nLa somme des angles d\'un triangle est toujours égale à 180°.\n\n## Types de triangles\n- **Équilatéral** : 3 côtés égaux, 3 angles de 60°\n- **Isocèle** : 2 côtés égaux\n- **Rectangle** : un angle de 90°', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Fonctions et Limites — 9ème',
            description: 'Introduction aux fonctions, domaines de définition et premières notions de limite.',
            published: true,
            authorId: trainer1.id,
            levelId: level9?.id,
            type: 'CLASS' as CourseType,
            category: 'COLLÈGE',
            subject: 'Mathématiques',
            packId: 201,
            groups: group9g1 ? { connect: [{ id: group9g1.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'Les Fonctions', order: 1,
                        lessons: {
                            create: [
                                { title: 'Notion de Fonction', type: 'TEXT' as LessonType, content: 'Une fonction f est une relation qui associe à chaque élément x de son domaine exactement une valeur f(x).\n\n**Notation :** f: x → f(x)\n\n**Exemple :** f(x) = 2x + 1\n- f(0) = 1\n- f(1) = 3\n- f(2) = 5', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Analyse — Préparation Bac',
            description: 'Cours intensif : dérivées, intégrales, suites numériques. Tout pour réussir le Bac.',
            published: true,
            authorId: trainer1.id,
            levelId: bac?.id,
            type: 'CLASS' as CourseType,
            category: 'SECOND',
            subject: 'Mathématiques',
            packId: 301,
            groups: groupBacG1 ? { connect: [{ id: groupBacG1.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'Dérivées', order: 1,
                        lessons: {
                            create: [
                                { title: 'Définition et Formules', type: 'TEXT' as LessonType, content: '# La dérivée\n\nLa dérivée d\'une fonction f en un point a mesure la pente de la tangente à la courbe en ce point.\n\n## Formules fondamentales\n- (xⁿ)\' = nxⁿ⁻¹\n- (sin x)\' = cos x\n- (cos x)\' = -sin x\n- (eˣ)\' = eˣ\n- (ln x)\' = 1/x', order: 1 },
                                { title: 'Exercices de Dérivation', type: 'TEXT' as LessonType, content: '**Ex 1 :** f(x) = 3x² + 2x - 5\nf\'(x) = 6x + 2\n\n**Ex 2 :** g(x) = x³ - 4x\ng\'(x) = 3x² - 4\n\n**Ex 3 :** h(x) = sin(2x)\nh\'(x) = 2cos(2x)', order: 2 },
                            ]
                        }
                    },
                    {
                        title: 'Intégrales', order: 2,
                        lessons: {
                            create: [
                                { title: 'Primitives et Intégrales Définies', type: 'TEXT' as LessonType, content: '# L\'intégration\n\nL\'intégrale est l\'opération inverse de la dérivation.\n\n## Formules de base\n∫ xⁿ dx = xⁿ⁺¹/(n+1) + C (n ≠ -1)\n∫ eˣ dx = eˣ + C\n∫ 1/x dx = ln|x| + C', order: 1 },
                            ]
                        }
                    },
                ]
            }
        });
    }

    // --- Trainer3 (Mehdi): Physics & SVT courses ---
    if (trainer3) {
        const group8g1 = groupMap.get('8ème Base:G1:201');
        const group9g1 = groupMap.get('9ème Base:G1:201');
        const groupBacG2 = groupMap.get('Bac:G2:305');

        await createCourseIfNotExists({
            title: 'Forces et Mouvements',
            description: 'Comprendre les lois de Newton et leurs applications dans la vie quotidienne.',
            published: true,
            authorId: trainer3.id,
            levelId: level8?.id,
            type: 'CLASS' as CourseType,
            category: 'COLLÈGE',
            subject: 'Physique-Chimie',
            packId: 202,
            groups: group8g1 ? { connect: [{ id: group8g1.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'Les Lois de Newton', order: 1,
                        lessons: {
                            create: [
                                { title: 'Première Loi : Principe d\'Inertie', type: 'TEXT' as LessonType, content: '# Principe d\'Inertie\n\nUn corps reste immobile ou en mouvement rectiligne uniforme si aucune force ne s\'exerce sur lui (ou si la somme des forces est nulle).\n\n**Exemples :**\n- Une balle lancée dans l\'espace continue sa trajectoire\n- Un objet posé sur une table reste immobile car les forces se compensent', order: 1 },
                                { title: 'Deuxième Loi : F = ma', type: 'TEXT' as LessonType, content: '# Relation Fondamentale de la Dynamique\n\nF = m × a\n\nOù :\n- F = force en Newtons (N)\n- m = masse en kilogrammes (kg)\n- a = accélération en m/s²\n\n**Exemple :** Une force de 10 N appliquée à un objet de 2 kg donne une accélération de 5 m/s².', order: 2 },
                                { title: 'Troisième Loi : Action-Réaction', type: 'TEXT' as LessonType, content: '# Principe d\'Action et de Réaction\n\nToute force exercée par un corps A sur un corps B s\'accompagne d\'une force de même intensité mais de sens opposé exercée par B sur A.\n\n**Exemples :**\n- La Terre attire la pomme, la pomme attire la Terre\n- Quand on pousse un mur, le mur nous pousse', order: 3 },
                            ]
                        }
                    },
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'La Cellule Vivante — SVT',
            description: 'Structure cellulaire, organites et fonctions essentielles du vivant.',
            published: true,
            authorId: trainer3.id,
            levelId: level8?.id,
            type: 'CLASS' as CourseType,
            category: 'COLLÈGE',
            subject: 'SVT',
            packId: 203,
            modules: {
                create: [
                    {
                        title: 'Structure de la Cellule', order: 1,
                        lessons: {
                            create: [
                                { title: 'Cellule Animale vs Végétale', type: 'TEXT' as LessonType, content: '# Comparaison\n\n| Caractéristique | Cellule Animale | Cellule Végétale |\n|---|---|---|\n| Paroi cellulaire | Non | Oui |\n| Chloroplastes | Non | Oui |\n| Vacuoles | Petites | Grande centrale |\n| Forme | Irrégulière | Rectangulaire |', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Introduction à la Philosophie',
            description: 'Les grands courants philosophiques, la pensée critique et la dissertation.',
            published: true,
            authorId: trainer3.id,
            levelId: bac?.id,
            type: 'CLASS' as CourseType,
            category: 'SECOND',
            subject: 'Philosophie',
            packId: 305,
            groups: groupBacG2 ? { connect: [{ id: groupBacG2.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'La Pensée Critique', order: 1,
                        lessons: {
                            create: [
                                { title: 'Qu\'est-ce que la philosophie ?', type: 'TEXT' as LessonType, content: '# La Philosophie\n\nLa philosophie est l\'amour de la sagesse (philo = amour, sophia = sagesse).\n\nElle cherche à répondre aux grandes questions :\n- Qu\'est-ce que la vérité ?\n- Qu\'est-ce que la justice ?\n- Qu\'est-ce que le bonheur ?\n- L\'homme est-il libre ?', order: 1 },
                                { title: 'Socrate et la Maïeutique', type: 'TEXT' as LessonType, content: 'Socrate utilisait la méthode de la maïeutique : l\'art de faire "accoucher" les esprits. Par le dialogue et le questionnement, il amenait ses interlocuteurs à découvrir la vérité par eux-mêmes.\n\n"Je sais que je ne sais rien" — Socrate', order: 2 },
                            ]
                        }
                    }
                ]
            }
        });
    }

    // --- Trainer2 (Sarah): Language courses ---
    if (trainer2) {
        await createCourseIfNotExists({
            title: 'English Basics — Level B1',
            description: 'Build your English foundation with grammar, vocabulary, and speaking practice.',
            published: true,
            authorId: trainer2.id,
            type: 'LANGUAGE' as CourseType,
            category: 'Language',
            language: 'Anglais',
            languageLevel: LanguageLevel.B1,
            packId: 400,
            modules: {
                create: [
                    {
                        title: 'Grammar Essentials', order: 1,
                        lessons: {
                            create: [
                                { title: 'Present Simple & Continuous', type: 'TEXT' as LessonType, content: '# Present Tenses\n\n## Present Simple\nUsed for habits and general truths.\n- I **work** every day.\n- She **likes** coffee.\n\n## Present Continuous\nUsed for actions happening now.\n- I **am working** right now.\n- They **are studying** English.\n\n## Key Difference\n- Simple: regular/habitual\n- Continuous: happening at this moment', order: 1 },
                                { title: 'Past Simple vs Present Perfect', type: 'TEXT' as LessonType, content: '# Past Tenses\n\n## Past Simple\nCompleted actions at a specific time.\n- I **visited** Paris last year.\n\n## Present Perfect\nPast actions connected to the present.\n- I **have visited** Paris (= I have the experience).\n\n## Signal Words\n- Past Simple: yesterday, last week, in 2020\n- Present Perfect: already, yet, ever, never, since, for', order: 2 },
                            ]
                        }
                    },
                    {
                        title: 'Vocabulary Building', order: 2,
                        lessons: {
                            create: [
                                { title: 'Everyday Conversations', type: 'TEXT' as LessonType, content: '# Common Phrases\n\n**Greetings:**\n- How\'s it going? / What\'s up?\n- Nice to meet you / Pleased to meet you\n\n**At a Restaurant:**\n- Could I see the menu, please?\n- I\'d like to order...\n- Can I have the bill?\n\n**Directions:**\n- Excuse me, where is...?\n- Turn left/right at the...\n- It\'s straight ahead', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Advanced English — Level B2',
            description: 'Advanced grammar, writing, and academic English skills.',
            published: true,
            authorId: trainer2.id,
            type: 'LANGUAGE' as CourseType,
            category: 'Language',
            language: 'Anglais',
            languageLevel: LanguageLevel.B2,
            packId: 400,
            modules: {
                create: [
                    {
                        title: 'Advanced Grammar', order: 1,
                        lessons: {
                            create: [
                                { title: 'Conditional Sentences', type: 'TEXT' as LessonType, content: '# Conditionals\n\n**Zero:** If + present, present (facts)\n**First:** If + present, will + verb (likely)\n**Second:** If + past, would + verb (unlikely)\n**Third:** If + past perfect, would have + past participle (impossible)\n\nExample: If I had studied harder, I would have passed.', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Français Intermédiaire — A2',
            description: 'Maîtrisez les bases du français : conjugaison, vocabulaire et compréhension.',
            published: true,
            authorId: trainer2.id,
            type: 'LANGUAGE' as CourseType,
            category: 'Language',
            language: 'Français',
            languageLevel: LanguageLevel.A2,
            packId: 401,
            modules: {
                create: [
                    {
                        title: 'Conjugaison', order: 1,
                        lessons: {
                            create: [
                                { title: 'Le Présent de l\'Indicatif', type: 'TEXT' as LessonType, content: '# Conjugaison au Présent\n\n## Verbes du 1er groupe (-er)\nParler → Je parle, tu parles, il/elle parle, nous parlons, vous parlez, ils/elles parlent\n\n## Verbes du 2ème groupe (-ir)\nFinir → Je finis, tu finis, il/elle finit, nous finissons, vous finissez, ils/elles finissent', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'Français Avancé — C1',
            description: 'Perfectionnez votre français : argumentation, nuances stylistiques, expression écrite.',
            published: true,
            authorId: trainer2.id,
            type: 'LANGUAGE' as CourseType,
            category: 'Language',
            language: 'Français',
            languageLevel: LanguageLevel.C1,
            packId: 401,
            modules: {
                create: [
                    {
                        title: 'Expression Écrite', order: 1,
                        lessons: {
                            create: [
                                { title: 'L\'Art de la Dissertation', type: 'TEXT' as LessonType, content: '# Structure de la Dissertation\n\n1. **Introduction** : amorce, problématique, annonce du plan\n2. **Développement** : thèse, antithèse, synthèse\n3. **Conclusion** : bilan, ouverture\n\n## Connecteurs logiques\n- En premier lieu / De plus / En revanche\n- Néanmoins / Toutefois / Par conséquent\n- En définitive / Pour conclure', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });
    }

    // --- Trainer4 (Fatma): Arabic courses ---
    if (trainer4) {
        const group7g2 = groupMap.get('7ème Base:G2:200');
        const groupPrim = groupMap.get('3ème Primaire:G1:101');

        await createCourseIfNotExists({
            title: 'قواعد اللغة العربية — السابعة',
            description: 'قواعد النحو والصرف للسنة السابعة أساسي',
            published: true,
            authorId: trainer4.id,
            levelId: level7?.id,
            type: 'CLASS' as CourseType,
            category: 'COLLÈGE',
            subject: 'Arabe',
            packId: 200,
            groups: group7g2 ? { connect: [{ id: group7g2.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'النحو الأساسي', order: 1,
                        lessons: {
                            create: [
                                { title: 'الفعل والفاعل والمفعول به', type: 'TEXT' as LessonType, content: '# الجملة الفعلية\n\nتتكون الجملة الفعلية من:\n- **الفعل**: يدل على حدث مرتبط بزمن\n- **الفاعل**: من قام بالفعل (مرفوع)\n- **المفعول به**: من وقع عليه الفعل (منصوب)\n\nمثال: كتب التلميذُ الدرسَ', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });

        await createCourseIfNotExists({
            title: 'القراءة والكتابة — الثالثة إبتدائي',
            description: 'تعلّم القراءة والكتابة للسنة الثالثة إبتدائي',
            published: true,
            authorId: trainer4.id,
            levelId: prim3?.id,
            type: 'CLASS' as CourseType,
            category: 'PRIMARY',
            subject: 'Arabe',
            packId: 100,
            groups: groupPrim ? { connect: [{ id: groupPrim.id }] } : undefined,
            modules: {
                create: [
                    {
                        title: 'الحروف والكلمات', order: 1,
                        lessons: {
                            create: [
                                { title: 'الحروف الأبجدية', type: 'TEXT' as LessonType, content: '# الحروف العربية\n\nأ ب ت ث ج ح خ د ذ ر ز س ش ص ض ط ظ ع غ ف ق ك ل م ن ه و ي\n\nعددها: 28 حرفا', order: 1 },
                            ]
                        }
                    }
                ]
            }
        });
    }

    // ═══════════════════════════════════════════════
    // 7. ENROLLMENTS (students ↔ courses)
    // ═══════════════════════════════════════════════
    console.log('🎓 Seeding enrollments...');

    const enrollmentPairs: [string, string][] = [
        // 7ème Math students → Math course
        ['yassine@eduplus.tn', 'Les Équations du 1er Degré'],
        ['amine@eduplus.tn', 'Les Équations du 1er Degré'],
        ['ali@eduplus.tn', 'Les Équations du 1er Degré'],
        ['rim@eduplus.tn', 'Les Équations du 1er Degré'],
        // 7ème Arabic students → Arabic course
        ['yassine@eduplus.tn', 'قواعد اللغة العربية — السابعة'],
        ['salma@eduplus.tn', 'قواعد اللغة العربية — السابعة'],
        ['rim@eduplus.tn', 'قواعد اللغة العربية — السابعة'],
        // 8ème students → Physics + Geometry
        ['nour@eduplus.tn', 'Forces et Mouvements'],
        ['nour@eduplus.tn', 'Géométrie dans l\'Espace — 8ème'],
        ['omar@eduplus.tn', 'Forces et Mouvements'],
        ['sami@eduplus.tn', 'Géométrie dans l\'Espace — 8ème'],
        // 8ème SVT
        ['nour@eduplus.tn', 'La Cellule Vivante — SVT'],
        // 9ème
        ['adam@eduplus.tn', 'Fonctions et Limites — 9ème'],
        // Bac students → Math + Philosophy
        ['khalil@eduplus.tn', 'Analyse — Préparation Bac'],
        ['yasmine@eduplus.tn', 'Analyse — Préparation Bac'],
        ['mehdi.student@eduplus.tn', 'Introduction à la Philosophie'],
        // Language students → English + French
        ['mariem@eduplus.tn', 'English Basics — Level B1'],
        ['wael@eduplus.tn', 'Advanced English — Level B2'],
        ['sami@eduplus.tn', 'English Basics — Level B1'],
        ['mariem@eduplus.tn', 'Français Intermédiaire — A2'],
        ['yasmine@eduplus.tn', 'Français Avancé — C1'],
        ['amira@eduplus.tn', 'Français Avancé — C1'],
        // Primaire
        ['ayoub@eduplus.tn', 'القراءة والكتابة — الثالثة إبتدائي'],
    ];

    let enrollCount = 0;
    for (const [studentEmail, courseTitle] of enrollmentPairs) {
        const student = userMap.get(studentEmail);
        const course = courseMap.get(courseTitle);
        if (!student || !course) continue;

        const existing = await prisma.enrollment.findFirst({
            where: { userId: student.id, courseId: course.id }
        });
        if (!existing) {
            await prisma.enrollment.create({
                data: { userId: student.id, courseId: course.id }
            });
            enrollCount++;
        }
    }
    console.log(`✅ Seeded ${enrollCount} enrollments`);

    // ═══════════════════════════════════════════════
    // 8. LIVE SESSIONS (SCHEDULED, ENDED with recordings)
    // ═══════════════════════════════════════════════
    console.log('🎥 Seeding live sessions...');

    const sessionsToCreate = [
        // Ended sessions with recordings (past)
        {
            title: 'Révision Équations — Examen Trimestriel',
            groupKey: '7ème Base:G1:201',
            trainer: trainer1,
            status: 'ENDED',
            scheduledAt: daysAgo(7),
            startedAt: daysAgo(7),
            endedAt: new Date(daysAgo(7).getTime() + 3600000),
            recordingUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
        {
            title: 'TD Forces et Mouvements',
            groupKey: '8ème Base:G1:201',
            trainer: trainer3,
            status: 'ENDED',
            scheduledAt: daysAgo(5),
            startedAt: daysAgo(5),
            endedAt: new Date(daysAgo(5).getTime() + 5400000),
            recordingUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
        {
            title: 'English Conversation Practice',
            groupKey: 'Anglais B1:G1:400',
            trainer: trainer2,
            status: 'ENDED',
            scheduledAt: daysAgo(3),
            startedAt: daysAgo(3),
            endedAt: new Date(daysAgo(3).getTime() + 3600000),
            recordingUrl: null,
        },
        {
            title: 'درس النحو — مراجعة شاملة',
            groupKey: '7ème Base:G2:200',
            trainer: trainer4,
            status: 'ENDED',
            scheduledAt: daysAgo(2),
            startedAt: daysAgo(2),
            endedAt: new Date(daysAgo(2).getTime() + 3600000),
            recordingUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        },
        // Scheduled sessions (future)
        {
            title: 'Géométrie — Contrôle Continu',
            groupKey: '8ème Base:G1:201',
            trainer: trainer1,
            status: 'SCHEDULED',
            scheduledAt: hoursFromNow(24),
            startedAt: null,
            endedAt: null,
            recordingUrl: null,
        },
        {
            title: 'Préparation Bac Blanc — Analyse',
            groupKey: 'Bac:G1:301',
            trainer: trainer1,
            status: 'SCHEDULED',
            scheduledAt: hoursFromNow(48),
            startedAt: null,
            endedAt: null,
            recordingUrl: null,
        },
        {
            title: 'Session SVT — Révision',
            groupKey: '8ème Base:G1:201',
            trainer: trainer3,
            status: 'SCHEDULED',
            scheduledAt: hoursFromNow(72),
            startedAt: null,
            endedAt: null,
            recordingUrl: null,
        },
        {
            title: 'Français C1 — Expression Orale',
            groupKey: 'Français C1:G1:401',
            trainer: trainer2,
            status: 'SCHEDULED',
            scheduledAt: hoursFromNow(96),
            startedAt: null,
            endedAt: null,
            recordingUrl: null,
        },
    ];

    let sessionCount = 0;
    for (const sess of sessionsToCreate) {
        if (!sess.trainer) continue;
        const group = groupMap.get(sess.groupKey);
        if (!group) continue;

        const existing = await prisma.liveSession.findFirst({
            where: { title: sess.title, trainerId: sess.trainer.id, groupId: group.id }
        });
        if (existing) continue;

        const suffix = Math.random().toString(36).substring(2, 10);
        await prisma.liveSession.create({
            data: {
                title: sess.title,
                roomName: `eduplus-g${group.id}-${suffix}`,
                groupId: group.id,
                trainerId: sess.trainer.id,
                status: sess.status,
                scheduledAt: sess.scheduledAt,
                startedAt: sess.startedAt,
                endedAt: sess.endedAt,
                recordingUrl: sess.recordingUrl,
            }
        });
        sessionCount++;
    }
    console.log(`✅ Seeded ${sessionCount} live sessions`);

    // ═══════════════════════════════════════════════
    // 9. PLACEMENT TESTS + QUESTIONS
    // ═══════════════════════════════════════════════
    console.log('📝 Seeding placement tests...');

    const testsToCreate = [
        {
            title: 'Test de Placement — Anglais',
            language: 'ENGLISH',
            isPublished: true,
            questions: [
                { questionText: 'What is the correct form? "She ___ to school every day."', options: ['go', 'goes', 'going', 'gone'], correctOption: 1, order: 1 },
                { questionText: 'Choose the correct sentence:', options: ['I have went there yesterday.', 'I went there yesterday.', 'I going there yesterday.', 'I was went there yesterday.'], correctOption: 1, order: 2 },
                { questionText: '"If I ___ rich, I would travel the world."', options: ['am', 'was', 'were', 'be'], correctOption: 2, order: 3 },
                { questionText: 'The passive form of "They built a house" is:', options: ['A house was built by them.', 'A house is built by them.', 'A house built by them.', 'A house was build by them.'], correctOption: 0, order: 4 },
                { questionText: 'Which word is a synonym of "happy"?', options: ['Sad', 'Joyful', 'Angry', 'Tired'], correctOption: 1, order: 5 },
                { questionText: '"I have been living here ___ 2015."', options: ['for', 'since', 'from', 'during'], correctOption: 1, order: 6 },
                { questionText: 'What does "ubiquitous" mean?', options: ['Rare', 'Present everywhere', 'Invisible', 'Dangerous'], correctOption: 1, order: 7 },
                { questionText: '"Not only ___ late, but he also forgot the documents."', options: ['he was', 'was he', 'he is', 'is he'], correctOption: 1, order: 8 },
                { questionText: 'Choose the correct relative pronoun: "The man ___ car was stolen called the police."', options: ['who', 'which', 'whose', 'whom'], correctOption: 2, order: 9 },
                { questionText: '"Had I known earlier, I ___ differently."', options: ['would act', 'would have acted', 'will act', 'acted'], correctOption: 1, order: 10 },
            ]
        },
        {
            title: 'Test de Placement — Français',
            language: 'FRENCH',
            isPublished: true,
            questions: [
                { questionText: 'Conjuguez "être" au présent : "Nous ___"', options: ['sont', 'sommes', 'êtes', 'suis'], correctOption: 1, order: 1 },
                { questionText: 'Quel est le pluriel de "un cheval" ?', options: ['des chevals', 'des chevaux', 'des chevales', 'des chevauls'], correctOption: 1, order: 2 },
                { questionText: '"Si j\'avais su, je ___ venu plus tôt."', options: ['aurais', 'serais', 'avais', 'étais'], correctOption: 1, order: 3 },
                { questionText: 'Le participe passé de "faire" est :', options: ['fait', 'fais', 'faisé', 'faisant'], correctOption: 0, order: 4 },
                { questionText: '"Il est parti ___ qu\'il pleuvait." Complétez :', options: ['malgré', 'bien', 'alors', 'quoique'], correctOption: 2, order: 5 },
                { questionText: 'Quel est le synonyme de "épuisé" ?', options: ['Content', 'Fatigué', 'Rapide', 'Curieux'], correctOption: 1, order: 6 },
                { questionText: '"Le livre ___ je parle est très intéressant."', options: ['que', 'qui', 'dont', 'où'], correctOption: 2, order: 7 },
                { questionText: 'Le subjonctif de "avoir" : "Il faut que tu ___"', options: ['as', 'aies', 'ais', 'auras'], correctOption: 1, order: 8 },
                { questionText: 'Que signifie "un euphémisme" ?', options: ['Une exagération', 'Une atténuation', 'Une comparaison', 'Une répétition'], correctOption: 1, order: 9 },
                { questionText: '"Nonobstant les difficultés, il ___ son projet."', options: ['abandonna', 'poursuivit', 'ignora', 'regretta'], correctOption: 1, order: 10 },
            ]
        },
        {
            title: 'Test de Placement — Espagnol',
            language: 'SPANISH',
            isPublished: true,
            questions: [
                { questionText: '"Yo ___ estudiante." Completa:', options: ['es', 'soy', 'estoy', 'ser'], correctOption: 1, order: 1 },
                { questionText: '"Ella ___ al cine ayer."', options: ['va', 'fue', 'iba', 'irá'], correctOption: 1, order: 2 },
                { questionText: '¿Cuál es el plural de "lápiz"?', options: ['lápizes', 'lápices', 'lápizs', 'lápicez'], correctOption: 1, order: 3 },
                { questionText: '"Si pudiera, ___ a España."', options: ['voy', 'iré', 'iría', 'fui'], correctOption: 2, order: 4 },
                { questionText: '¿Qué significa "amable"?', options: ['Triste', 'Gentil', 'Rápido', 'Fuerte'], correctOption: 1, order: 5 },
            ]
        },
        {
            title: 'Test de Placement — Allemand',
            language: 'GERMAN',
            isPublished: true,
            questions: [
                { questionText: '"Ich ___ Schüler." Ergänzen Sie:', options: ['bist', 'bin', 'ist', 'sind'], correctOption: 1, order: 1 },
                { questionText: '"Gestern ___ ich ins Kino gegangen."', options: ['habe', 'bin', 'war', 'hatte'], correctOption: 1, order: 2 },
                { questionText: 'Was ist der Plural von "das Kind"?', options: ['die Kinder', 'die Kinds', 'die Kindern', 'die Kindere'], correctOption: 0, order: 3 },
                { questionText: '"Wenn ich reich ___, würde ich reisen."', options: ['bin', 'wäre', 'war', 'sei'], correctOption: 1, order: 4 },
                { questionText: 'Was bedeutet "fleißig"?', options: ['Faul', 'Fleissig/Hardworking', 'Traurig', 'Schnell'], correctOption: 1, order: 5 },
            ]
        },
    ];

    for (const testData of testsToCreate) {
        const existing = await prisma.placementTest.findFirst({
            where: { language: testData.language, isPublished: true }
        });
        if (existing) continue;

        await prisma.placementTest.create({
            data: {
                title: testData.title,
                language: testData.language,
                isPublished: testData.isPublished,
                questions: {
                    create: testData.questions
                }
            }
        });
    }
    console.log(`✅ Seeded ${testsToCreate.length} placement tests`);

    // ═══════════════════════════════════════════════
    // 10. NOTIFICATIONS (diverse types)
    // ═══════════════════════════════════════════════
    console.log('🔔 Seeding notifications...');

    const notificationsToCreate = [
        {
            title: '🎉 Bienvenue sur EduPlus Academy !',
            message: 'Bienvenue dans votre espace d\'apprentissage personnalisé. Explorez vos cours et commencez votre parcours vers l\'excellence.',
            target: 'ALL', type: 'SYSTEM', createdAt: daysAgo(30),
        },
        {
            title: '📢 Mise à jour de la plateforme',
            message: 'Nous avons ajouté de nouvelles fonctionnalités : messagerie améliorée, sessions en direct et système de notifications. Profitez-en !',
            target: 'ALL', type: 'ADMIN', createdAt: daysAgo(14),
        },
        {
            title: '📚 Nouveau cours disponible : Analyse — Préparation Bac',
            message: 'Ahmed Ben Ali a publié un nouveau cours "Analyse — Préparation Bac" avec des chapitres sur les dérivées et intégrales.',
            target: 'STUDENTS', type: 'COURSE', createdAt: daysAgo(10),
        },
        {
            title: '🎥 Session en direct : Révision Équations',
            message: 'Ahmed Ben Ali a programmé une session en direct "Révision Équations — Examen Trimestriel" pour le groupe 7ème Base G1.',
            target: 'STUDENTS', type: 'LIVE', createdAt: daysAgo(8),
        },
        {
            title: '🔴 Session en direct maintenant !',
            message: 'Ahmed Ben Ali vient de lancer la session "Révision Équations". Rejoignez maintenant !',
            target: 'STUDENTS', type: 'LIVE', createdAt: daysAgo(7),
        },
        {
            title: '🎬 Enregistrement disponible',
            message: 'L\'enregistrement de "Révision Équations" est maintenant disponible. Regardez le replay !',
            target: 'STUDENTS', type: 'LIVE', createdAt: daysAgo(6),
        },
        {
            title: '📖 Nouveaux cours de langues ajoutés',
            message: 'Sarah Mansour a publié 4 nouveaux cours de langues : English B1, English B2, Français A2 et Français C1.',
            target: 'STUDENTS', type: 'COURSE', createdAt: daysAgo(5),
        },
        {
            title: '🏫 Rappel : Inscriptions ouvertes',
            message: 'Les inscriptions pour les packs du trimestre 2 sont ouvertes. Ne manquez pas cette opportunité !',
            target: 'ALL', type: 'ADMIN', createdAt: daysAgo(3),
        },
        {
            title: '👨‍🏫 Bienvenue aux formateurs',
            message: 'Formateurs, vous pouvez maintenant programmer des sessions en direct et gérer vos cours depuis le tableau de bord.',
            target: 'TRAINERS', type: 'ADMIN', createdAt: daysAgo(2),
        },
        {
            title: '📝 Tests de placement disponibles',
            message: 'Les tests de placement en Anglais, Français, Espagnol et Allemand sont maintenant disponibles pour les étudiants en langues.',
            target: 'STUDENTS', type: 'SYSTEM', createdAt: daysAgo(1),
        },
    ];

    for (const n of notificationsToCreate) {
        const existing = await prisma.notification.findFirst({
            where: { title: n.title }
        });
        if (existing) continue;

        const notif = await prisma.notification.create({
            data: {
                title: n.title,
                message: n.message,
                target: n.target,
                type: n.type,
                createdAt: n.createdAt,
            }
        });

        // Mark some as read by some students
        const readStudents = ['yassine@eduplus.tn', 'amine@eduplus.tn', 'nour@eduplus.tn'];
        for (const email of readStudents) {
            const student = userMap.get(email);
            if (!student) continue;
            // Mark older notifications as read (50% chance for recent ones)
            const isOld = n.createdAt.getTime() < daysAgo(5).getTime();
            if (isOld || Math.random() > 0.5) {
                await prisma.notificationRead.create({
                    data: { userId: student.id, notificationId: notif.id }
                }).catch(() => {}); // ignore duplicates
            }
        }
    }
    console.log(`✅ Seeded ${notificationsToCreate.length} notifications`);

    // ═══════════════════════════════════════════════
    // 11. CONVERSATIONS + MESSAGES
    // ═══════════════════════════════════════════════
    console.log('💬 Seeding conversations and messages...');

    // DM between Yassine and Amine (classmates)
    const yassine = userMap.get('yassine@eduplus.tn');
    const amineUser = userMap.get('amine@eduplus.tn');
    const salmaUser = userMap.get('salma@eduplus.tn');
    const nourUser = userMap.get('nour@eduplus.tn');
    const mariemUser = userMap.get('mariem@eduplus.tn');

    if (yassine && amineUser) {
        const existingDM = await prisma.conversation.findFirst({
            where: {
                type: 'DIRECT',
                AND: [
                    { participants: { some: { userId: yassine.id } } },
                    { participants: { some: { userId: amineUser.id } } }
                ]
            }
        });

        if (!existingDM) {
            const dm = await prisma.conversation.create({
                data: {
                    type: 'DIRECT',
                    participants: {
                        create: [
                            { userId: yassine.id },
                            { userId: amineUser.id }
                        ]
                    }
                }
            });

            const messages = [
                { senderId: yassine.id, content: 'Salut Amine ! Tu as compris l\'exercice 3 du cours d\'équations ?', type: 'TEXT', createdAt: hoursAgo(48) },
                { senderId: amineUser.id, content: 'Salut ! Oui, il faut d\'abord développer le membre gauche', type: 'TEXT', createdAt: hoursAgo(47) },
                { senderId: yassine.id, content: 'Ah d\'accord, je vais réessayer. Merci !', type: 'TEXT', createdAt: hoursAgo(46) },
                { senderId: amineUser.id, content: 'De rien ! Tu viens à la session en direct demain ?', type: 'TEXT', createdAt: hoursAgo(45) },
                { senderId: yassine.id, content: 'Oui bien sûr, je ne vais pas la rater 👍', type: 'TEXT', createdAt: hoursAgo(44) },
                { senderId: amineUser.id, content: 'Super, à demain alors !', type: 'TEXT', createdAt: hoursAgo(43) },
            ];

            for (const msg of messages) {
                await prisma.message.create({
                    data: {
                        content: msg.content,
                        type: msg.type,
                        senderId: msg.senderId,
                        conversationId: dm.id,
                        createdAt: msg.createdAt,
                    }
                });
            }
        }
    }

    // DM between Mariem and trainer2 (Sarah) about English
    if (mariemUser && trainer2) {
        const existingDM = await prisma.conversation.findFirst({
            where: {
                type: 'DIRECT',
                AND: [
                    { participants: { some: { userId: mariemUser.id } } },
                    { participants: { some: { userId: trainer2.id } } }
                ]
            }
        });

        if (!existingDM) {
            const dm = await prisma.conversation.create({
                data: {
                    type: 'DIRECT',
                    participants: {
                        create: [
                            { userId: mariemUser.id },
                            { userId: trainer2.id }
                        ]
                    }
                }
            });

            const messages = [
                { senderId: mariemUser.id, content: 'Bonjour Madame Sarah, j\'ai une question sur les conditionals', type: 'TEXT', createdAt: hoursAgo(24) },
                { senderId: trainer2.id, content: 'Bonjour Mariem ! Bien sûr, posez votre question.', type: 'TEXT', createdAt: hoursAgo(23) },
                { senderId: mariemUser.id, content: 'Quelle est la différence entre le second et le third conditional ?', type: 'TEXT', createdAt: hoursAgo(22) },
                { senderId: trainer2.id, content: 'Excellente question ! Le second conditional parle de situations hypothétiques au présent ("If I were rich, I would travel"). Le third conditional parle de situations impossibles dans le passé ("If I had studied, I would have passed").', type: 'TEXT', createdAt: hoursAgo(21) },
                { senderId: mariemUser.id, content: 'Merci beaucoup ! C\'est très clair maintenant 😊', type: 'TEXT', createdAt: hoursAgo(20) },
            ];

            for (const msg of messages) {
                await prisma.message.create({
                    data: {
                        content: msg.content,
                        type: msg.type,
                        senderId: msg.senderId,
                        conversationId: dm.id,
                        createdAt: msg.createdAt,
                    }
                });
            }
        }
    }

    // Group conversation created by trainer1 for 7ème Math students
    if (trainer1 && yassine && amineUser) {
        const aliUser = userMap.get('ali@eduplus.tn');
        const rimUser = userMap.get('rim@eduplus.tn');

        const existingGroup = await prisma.conversation.findFirst({
            where: { name: 'Maths 7ème — Révisions', type: 'GROUP' }
        });

        if (!existingGroup) {
            const participantIds = [trainer1.id, yassine.id, amineUser.id];
            if (aliUser) participantIds.push(aliUser.id);
            if (rimUser) participantIds.push(rimUser.id);

            const groupConv = await prisma.conversation.create({
                data: {
                    name: 'Maths 7ème — Révisions',
                    type: 'GROUP',
                    participants: {
                        create: participantIds.map(id => ({ userId: id }))
                    }
                }
            });

            const msgs = [
                { senderId: trainer1.id, content: 'Bonjour à tous ! J\'ai créé ce groupe pour les révisions de maths.', type: 'TEXT', createdAt: hoursAgo(72) },
                { senderId: trainer1.id, content: 'N\'hésitez pas à poser vos questions ici, je répondrai dans la journée.', type: 'TEXT', createdAt: hoursAgo(71) },
                { senderId: yassine.id, content: 'Merci professeur ! Est-ce qu\'on peut avoir des exercices supplémentaires ?', type: 'TEXT', createdAt: hoursAgo(70) },
                { senderId: amineUser.id, content: 'Oui je suis intéressé aussi !', type: 'TEXT', createdAt: hoursAgo(69) },
                { senderId: trainer1.id, content: 'Bien sûr, je vais préparer une série d\'exercices et la partager ici demain.', type: 'TEXT', createdAt: hoursAgo(68) },
            ];
            if (aliUser) {
                msgs.push({ senderId: aliUser.id, content: 'Super, merci professeur 👍', type: 'TEXT', createdAt: hoursAgo(67) });
            }

            for (const msg of msgs) {
                await prisma.message.create({
                    data: {
                        content: msg.content,
                        type: msg.type,
                        senderId: msg.senderId,
                        conversationId: groupConv.id,
                        createdAt: msg.createdAt,
                    }
                });
            }
        }
    }

    console.log('✅ Seeded conversations and messages');

    // ═══════════════════════════════════════════════
    // 12. QUIZZES + QUESTIONS (per course, per trainer)
    // ═══════════════════════════════════════════════
    console.log('📝 Seeding quizzes and questions...');

    interface QuizSeed {
        title: string; description: string; duration: number;
        authorEmail: string; courseTitle?: string; groupKey?: string;
        isPublished: boolean; type: string;
        questions: { questionText: string; options: string[]; correctOption: number; order: number }[];
    }

    const quizzesToCreate: QuizSeed[] = [
        {
            title: 'Quiz — Équations du 1er Degré', description: 'Vérifiez votre compréhension des équations', duration: 20,
            authorEmail: 'trainer1@eduplus.tn', courseTitle: 'Les Équations du 1er Degré', groupKey: '7ème Base:G1:201',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: 'Résoudre : x + 5 = 12', options: ['x = 5', 'x = 7', 'x = 12', 'x = 17'], correctOption: 1, order: 1 },
                { questionText: 'Résoudre : 3x = 15', options: ['x = 3', 'x = 5', 'x = 12', 'x = 45'], correctOption: 1, order: 2 },
                { questionText: 'Résoudre : 2x - 4 = 10', options: ['x = 3', 'x = 5', 'x = 7', 'x = 14'], correctOption: 2, order: 3 },
                { questionText: 'Que signifie "résoudre une équation" ?', options: ['Simplifier', 'Trouver la valeur de x', 'Développer', 'Factoriser'], correctOption: 1, order: 4 },
                { questionText: 'Résoudre : 5(x - 2) = 15', options: ['x = 1', 'x = 3', 'x = 5', 'x = 7'], correctOption: 2, order: 5 },
            ]
        },
        {
            title: 'Quiz — Géométrie 8ème', description: 'Testez vos connaissances en géométrie', duration: 25,
            authorEmail: 'trainer1@eduplus.tn', courseTitle: 'Géométrie dans l\'Espace — 8ème', groupKey: '8ème Base:G1:201',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: 'Un angle droit mesure :', options: ['45°', '90°', '180°', '360°'], correctOption: 1, order: 1 },
                { questionText: 'La somme des angles d\'un triangle est :', options: ['90°', '180°', '270°', '360°'], correctOption: 1, order: 2 },
                { questionText: 'Deux angles supplémentaires ont une somme de :', options: ['90°', '180°', '270°', '360°'], correctOption: 1, order: 3 },
                { questionText: 'Un triangle équilatéral a :', options: ['2 côtés égaux', '3 côtés égaux', '0 côté égal', '1 angle droit'], correctOption: 1, order: 4 },
            ]
        },
        {
            title: 'Quiz — Analyse Bac', description: 'Préparation intensive aux dérivées', duration: 30,
            authorEmail: 'trainer1@eduplus.tn', courseTitle: 'Analyse — Préparation Bac', groupKey: 'Bac:G1:301',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: 'La dérivée de x³ est :', options: ['x²', '3x²', '3x', 'x³'], correctOption: 1, order: 1 },
                { questionText: 'La dérivée de sin(x) est :', options: ['-cos(x)', 'cos(x)', 'sin(x)', '-sin(x)'], correctOption: 1, order: 2 },
                { questionText: 'La dérivée de eˣ est :', options: ['xeˣ', 'eˣ', 'e', '1/eˣ'], correctOption: 1, order: 3 },
                { questionText: '∫ 2x dx = ?', options: ['x²+C', '2x²+C', 'x+C', '2+C'], correctOption: 0, order: 4 },
                { questionText: 'La dérivée de ln(x) est :', options: ['x', '1/x', 'ln(x)/x', 'eˣ'], correctOption: 1, order: 5 },
            ]
        },
        {
            title: 'Quiz — Forces et Mouvements', description: 'Les lois de Newton', duration: 20,
            authorEmail: 'trainer3@eduplus.tn', courseTitle: 'Forces et Mouvements', groupKey: '8ème Base:G1:201',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: 'F = m × a est la :', options: ['1ère loi', '2ème loi', '3ème loi', 'Loi de gravité'], correctOption: 1, order: 1 },
                { questionText: 'L\'unité de force est :', options: ['kg', 'Joule', 'Newton', 'Pascal'], correctOption: 2, order: 2 },
                { questionText: 'Le principe d\'inertie est la :', options: ['1ère loi', '2ème loi', '3ème loi', 'Loi de Ohm'], correctOption: 0, order: 3 },
                { questionText: 'Action-réaction signifie :', options: ['F₁ = F₂', 'F₁ = -F₂', 'F₁ > F₂', 'F₁ + F₂ = 0'], correctOption: 1, order: 4 },
            ]
        },
        {
            title: 'English B1 Grammar Quiz', description: 'Test your B1 grammar knowledge', duration: 15,
            authorEmail: 'trainer2@eduplus.tn', courseTitle: 'English Basics — Level B1',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: '"She ___ coffee every morning."', options: ['drink', 'drinks', 'drinking', 'drank'], correctOption: 1, order: 1 },
                { questionText: '"I ___ to Paris last year."', options: ['go', 'have gone', 'went', 'going'], correctOption: 2, order: 2 },
                { questionText: '"They ___ for 2 hours."', options: ['study', 'studied', 'have been studying', 'studies'], correctOption: 2, order: 3 },
                { questionText: '"If it rains, I ___ stay home."', options: ['would', 'will', 'can', 'am'], correctOption: 1, order: 4 },
            ]
        },
        {
            title: 'Quiz Français A2 — Conjugaison', description: 'Testez votre conjugaison', duration: 15,
            authorEmail: 'trainer2@eduplus.tn', courseTitle: 'Français Intermédiaire — A2',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: 'Conjuguez "parler" : Nous ___', options: ['parle', 'parlez', 'parlons', 'parlent'], correctOption: 2, order: 1 },
                { questionText: 'Le passé composé de "finir" (je) :', options: ['j\'ai fini', 'je finis', 'j\'ai finir', 'je finissais'], correctOption: 0, order: 2 },
                { questionText: '"Elles ___ au cinéma hier."', options: ['vont', 'allaient', 'sont allées', 'iront'], correctOption: 2, order: 3 },
            ]
        },
        {
            title: 'Quiz SVT — La Cellule', description: 'Structure cellulaire', duration: 15,
            authorEmail: 'trainer3@eduplus.tn', courseTitle: 'La Cellule Vivante — SVT',
            isPublished: true, type: 'COURSE',
            questions: [
                { questionText: 'Les chloroplastes se trouvent dans :', options: ['Cellule animale', 'Cellule végétale', 'Les deux', 'Aucune'], correctOption: 1, order: 1 },
                { questionText: 'La cellule végétale a une :', options: ['Membrane seule', 'Paroi cellulaire', 'Coquille', 'Peau'], correctOption: 1, order: 2 },
                { questionText: 'Le noyau contient :', options: ['L\'eau', 'L\'ADN', 'Les vitamines', 'Le sucre'], correctOption: 1, order: 3 },
            ]
        },
    ];

    const quizMap = new Map<string, any>();
    let quizCount = 0;
    for (const q of quizzesToCreate) {
        const author = userMap.get(q.authorEmail);
        if (!author) continue;
        const course = q.courseTitle ? courseMap.get(q.courseTitle) : null;
        const group = q.groupKey ? groupMap.get(q.groupKey) : null;

        const existing = await prisma.quiz.findFirst({ where: { title: q.title, authorId: author.id } });
        if (existing) { quizMap.set(q.title, existing); continue; }

        const quiz = await prisma.quiz.create({
            data: {
                title: q.title, description: q.description, duration: q.duration,
                authorId: author.id, courseId: course?.id || null, groupId: group?.id || null,
                isPublished: q.isPublished, type: q.type,
                questions: { create: q.questions }
            }
        });
        quizMap.set(q.title, quiz);
        quizCount++;
    }
    console.log(`✅ Seeded ${quizCount} quizzes`);

    // ═══════════════════════════════════════════════
    // 13. QUIZ ATTEMPTS (realistic scores)
    // ═══════════════════════════════════════════════
    console.log('🎯 Seeding quiz attempts...');

    interface AttemptSeed { studentEmail: string; quizTitle: string; score: number; totalQuestions: number }
    const attemptData: AttemptSeed[] = [
        { studentEmail: 'yassine@eduplus.tn', quizTitle: 'Quiz — Équations du 1er Degré', score: 4, totalQuestions: 5 },
        { studentEmail: 'amine@eduplus.tn', quizTitle: 'Quiz — Équations du 1er Degré', score: 3, totalQuestions: 5 },
        { studentEmail: 'ali@eduplus.tn', quizTitle: 'Quiz — Équations du 1er Degré', score: 5, totalQuestions: 5 },
        { studentEmail: 'rim@eduplus.tn', quizTitle: 'Quiz — Équations du 1er Degré', score: 2, totalQuestions: 5 },
        { studentEmail: 'nour@eduplus.tn', quizTitle: 'Quiz — Géométrie 8ème', score: 3, totalQuestions: 4 },
        { studentEmail: 'nour@eduplus.tn', quizTitle: 'Quiz — Forces et Mouvements', score: 2, totalQuestions: 4 },
        { studentEmail: 'omar@eduplus.tn', quizTitle: 'Quiz — Forces et Mouvements', score: 4, totalQuestions: 4 },
        { studentEmail: 'nour@eduplus.tn', quizTitle: 'Quiz SVT — La Cellule', score: 3, totalQuestions: 3 },
        { studentEmail: 'sami@eduplus.tn', quizTitle: 'Quiz — Géométrie 8ème', score: 2, totalQuestions: 4 },
        { studentEmail: 'khalil@eduplus.tn', quizTitle: 'Quiz — Analyse Bac', score: 4, totalQuestions: 5 },
        { studentEmail: 'yasmine@eduplus.tn', quizTitle: 'Quiz — Analyse Bac', score: 3, totalQuestions: 5 },
        { studentEmail: 'mariem@eduplus.tn', quizTitle: 'English B1 Grammar Quiz', score: 3, totalQuestions: 4 },
        { studentEmail: 'sami@eduplus.tn', quizTitle: 'English B1 Grammar Quiz', score: 2, totalQuestions: 4 },
        { studentEmail: 'wael@eduplus.tn', quizTitle: 'English B1 Grammar Quiz', score: 4, totalQuestions: 4 },
        { studentEmail: 'mariem@eduplus.tn', quizTitle: 'Quiz Français A2 — Conjugaison', score: 2, totalQuestions: 3 },
    ];

    let attemptCount = 0;
    for (const a of attemptData) {
        const student = userMap.get(a.studentEmail);
        const quiz = quizMap.get(a.quizTitle);
        if (!student || !quiz) continue;
        const existing = await prisma.quizAttempt.findFirst({ where: { userId: student.id, quizId: quiz.id } });
        if (existing) continue;
        await prisma.quizAttempt.create({
            data: {
                userId: student.id, quizId: quiz.id,
                score: a.score, totalQuestions: a.totalQuestions,
                startedAt: daysAgo(Math.floor(Math.random() * 14) + 1),
                completedAt: daysAgo(Math.floor(Math.random() * 14)),
            }
        });
        attemptCount++;
    }
    console.log(`✅ Seeded ${attemptCount} quiz attempts`);

    // ═══════════════════════════════════════════════
    // 14. LESSON PROGRESS (students completing lessons)
    // ═══════════════════════════════════════════════
    console.log('📈 Seeding lesson progress...');

    // Get all lessons grouped by course
    const allCourses = await prisma.course.findMany({
        include: { modules: { include: { lessons: { select: { id: true }, orderBy: { order: 'asc' } } }, orderBy: { order: 'asc' } } }
    });

    const courseLessons = new Map<string, number[]>();
    for (const c of allCourses) {
        const lessonIds = c.modules.flatMap(m => m.lessons.map(l => l.id));
        courseLessons.set(c.title, lessonIds);
    }

    // Define progress: [studentEmail, courseTitle, percentComplete]
    const progressData: [string, string, number][] = [
        ['yassine@eduplus.tn', 'Les Équations du 1er Degré', 100],
        ['amine@eduplus.tn', 'Les Équations du 1er Degré', 60],
        ['ali@eduplus.tn', 'Les Équations du 1er Degré', 80],
        ['rim@eduplus.tn', 'Les Équations du 1er Degré', 40],
        ['nour@eduplus.tn', 'Géométrie dans l\'Espace — 8ème', 100],
        ['nour@eduplus.tn', 'Forces et Mouvements', 66],
        ['nour@eduplus.tn', 'La Cellule Vivante — SVT', 100],
        ['omar@eduplus.tn', 'Forces et Mouvements', 100],
        ['sami@eduplus.tn', 'Géométrie dans l\'Espace — 8ème', 33],
        ['adam@eduplus.tn', 'Fonctions et Limites — 9ème', 100],
        ['khalil@eduplus.tn', 'Analyse — Préparation Bac', 75],
        ['yasmine@eduplus.tn', 'Analyse — Préparation Bac', 50],
        ['mariem@eduplus.tn', 'English Basics — Level B1', 66],
        ['wael@eduplus.tn', 'Advanced English — Level B2', 100],
        ['sami@eduplus.tn', 'English Basics — Level B1', 33],
        ['mariem@eduplus.tn', 'Français Intermédiaire — A2', 100],
        ['yasmine@eduplus.tn', 'Français Avancé — C1', 100],
        ['amira@eduplus.tn', 'Français Avancé — C1', 50],
        ['ayoub@eduplus.tn', 'القراءة والكتابة — الثالثة إبتدائي', 100],
        ['yassine@eduplus.tn', 'قواعد اللغة العربية — السابعة', 100],
        ['salma@eduplus.tn', 'قواعد اللغة العربية — السابعة', 100],
        ['mehdi.student@eduplus.tn', 'Introduction à la Philosophie', 50],
    ];

    let progressCount = 0;
    for (const [email, courseTitle, pct] of progressData) {
        const student = userMap.get(email);
        const lessons = courseLessons.get(courseTitle);
        if (!student || !lessons || lessons.length === 0) continue;
        const numToComplete = Math.max(1, Math.round((pct / 100) * lessons.length));
        const lessonsToComplete = lessons.slice(0, numToComplete);
        for (const lessonId of lessonsToComplete) {
            const existing = await prisma.lessonProgress.findFirst({ where: { userId: student.id, lessonId } });
            if (!existing) {
                await prisma.lessonProgress.create({
                    data: { userId: student.id, lessonId, completedAt: daysAgo(Math.floor(Math.random() * 20)) }
                });
                progressCount++;
            }
        }
    }
    console.log(`✅ Seeded ${progressCount} lesson progress records`);

    // ═══════════════════════════════════════════════
    // 15. ADDITIONAL COURSES (more content for each pack)
    // ═══════════════════════════════════════════════
    console.log('📖 Seeding additional courses...');

    if (trainer1) {
        const group7g1 = groupMap.get('7ème Base:G1:201');
        await createCourseIfNotExists({
            title: 'Calcul Numérique — 7ème', description: 'Fractions, puissances et calcul mental.',
            published: true, authorId: trainer1.id, levelId: level7?.id,
            type: 'CLASS' as CourseType, category: 'COLLÈGE', subject: 'Mathématiques', packId: 201,
            groups: group7g1 ? { connect: [{ id: group7g1.id }] } : undefined,
            modules: { create: [
                { title: 'Les Fractions', order: 1, lessons: { create: [
                    { title: 'Addition et soustraction de fractions', type: 'TEXT' as LessonType, content: '# Opérations sur les fractions\n\nPour additionner ou soustraire des fractions, il faut un dénominateur commun.\n\nExemple : 1/3 + 1/4 = 4/12 + 3/12 = 7/12', order: 1 },
                    { title: 'Multiplication et division', type: 'TEXT' as LessonType, content: '# Multiplication\na/b × c/d = ac/bd\n\n# Division\na/b ÷ c/d = a/b × d/c', order: 2 },
                ]}},
                { title: 'Les Puissances', order: 2, lessons: { create: [
                    { title: 'Règles des puissances', type: 'TEXT' as LessonType, content: '# Propriétés\n- aⁿ × aᵐ = aⁿ⁺ᵐ\n- aⁿ / aᵐ = aⁿ⁻ᵐ\n- (aⁿ)ᵐ = aⁿˣᵐ\n- a⁰ = 1', order: 1 },
                ]}},
            ]}
        });

        const groupSec = groupMap.get('1ère Secondaire:G1:301');
        await createCourseIfNotExists({
            title: 'Probabilités et Statistiques — 1ère Sec', description: 'Introduction aux probabilités et à l\'analyse statistique.',
            published: true, authorId: trainer1.id, levelId: sec1?.id,
            type: 'CLASS' as CourseType, category: 'SECOND', subject: 'Mathématiques', packId: 301,
            groups: groupSec ? { connect: [{ id: groupSec.id }] } : undefined,
            modules: { create: [
                { title: 'Probabilités', order: 1, lessons: { create: [
                    { title: 'Expérience aléatoire et événements', type: 'TEXT' as LessonType, content: '# Probabilités\nUne expérience aléatoire est une expérience dont le résultat est incertain.\nP(A) = nombre de cas favorables / nombre de cas possibles', order: 1 },
                    { title: 'Arbre de probabilités', type: 'TEXT' as LessonType, content: '# Arbres\nOn utilise un arbre pour représenter les suites d\'expériences.\nLa probabilité d\'un chemin = produit des probabilités sur le chemin.', order: 2 },
                ]}},
            ]}
        });
    }

    if (trainer3) {
        const group9g1 = groupMap.get('9ème Base:G1:201');
        await createCourseIfNotExists({
            title: 'Électricité et Circuits — 9ème', description: 'Courant, tension, résistance et loi d\'Ohm.',
            published: true, authorId: trainer3.id, levelId: level9?.id,
            type: 'CLASS' as CourseType, category: 'COLLÈGE', subject: 'Physique-Chimie', packId: 202,
            groups: group9g1 ? { connect: [{ id: group9g1.id }] } : undefined,
            modules: { create: [
                { title: 'Loi d\'Ohm', order: 1, lessons: { create: [
                    { title: 'Tension, courant et résistance', type: 'TEXT' as LessonType, content: '# Loi d\'Ohm\nU = R × I\n- U = tension (Volts)\n- R = résistance (Ohms)\n- I = intensité (Ampères)', order: 1 },
                    { title: 'Circuits série et parallèle', type: 'TEXT' as LessonType, content: '# Circuits\n## Série\nI est la même partout. U = U1 + U2\n## Parallèle\nU est la même partout. I = I1 + I2', order: 2 },
                ]}},
            ]}
        });
    }

    if (trainer4) {
        const group8g2 = groupMap.get('8ème Base:G2:200');
        await createCourseIfNotExists({
            title: 'الإنشاء والتعبير — الثامنة', description: 'تقنيات التعبير الكتابي والإنشاء الأدبي',
            published: true, authorId: trainer4.id, levelId: level8?.id,
            type: 'CLASS' as CourseType, category: 'COLLÈGE', subject: 'Arabe', packId: 200,
            groups: group8g2 ? { connect: [{ id: group8g2.id }] } : undefined,
            modules: { create: [
                { title: 'التعبير الكتابي', order: 1, lessons: { create: [
                    { title: 'كيفية كتابة مقال', type: 'TEXT' as LessonType, content: '# كتابة المقال\n\n1. المقدمة: تمهيد للموضوع\n2. العرض: الأفكار الرئيسية\n3. الخاتمة: خلاصة وتفتح', order: 1 },
                ]}},
            ]}
        });
    }

    if (trainer2) {
        await createCourseIfNotExists({
            title: 'English Starter — Level A1', description: 'Your first steps in English. Alphabet, greetings, basic vocabulary.',
            published: true, authorId: trainer2.id,
            type: 'LANGUAGE' as CourseType, category: 'Language', language: 'Anglais', languageLevel: LanguageLevel.A1, packId: 400,
            modules: { create: [
                { title: 'First Steps', order: 1, lessons: { create: [
                    { title: 'The Alphabet & Numbers', type: 'TEXT' as LessonType, content: '# The English Alphabet\nA B C D E F G H I J K L M N O P Q R S T U V W X Y Z\n\n# Numbers 1-20\none, two, three, four, five, six, seven, eight, nine, ten...', order: 1 },
                    { title: 'Greetings & Introductions', type: 'TEXT' as LessonType, content: '# Hello!\n- Hello / Hi\n- My name is...\n- Nice to meet you\n- How are you? I\'m fine, thank you.', order: 2 },
                ]}},
            ]}
        });

        await createCourseIfNotExists({
            title: 'Français Avancé — B2', description: 'Argumentation, compréhension orale avancée, et expression nuancée.',
            published: true, authorId: trainer2.id,
            type: 'LANGUAGE' as CourseType, category: 'Language', language: 'Français', languageLevel: LanguageLevel.B2, packId: 401,
            modules: { create: [
                { title: 'Argumentation', order: 1, lessons: { create: [
                    { title: 'Construire un argument', type: 'TEXT' as LessonType, content: '# L\'argumentation\n\n1. Thèse : votre position\n2. Arguments : vos raisons\n3. Exemples : preuves concrètes\n4. Conclusion : synthèse', order: 1 },
                ]}},
            ]}
        });
    }

    console.log('✅ Seeded additional courses');

    // ═══════════════════════════════════════════════
    // 16. ADDITIONAL ENROLLMENTS for new courses
    // ═══════════════════════════════════════════════
    console.log('🎓 Seeding additional enrollments...');
    const extraEnrollments: [string, string][] = [
        ['yassine@eduplus.tn', 'Calcul Numérique — 7ème'],
        ['amine@eduplus.tn', 'Calcul Numérique — 7ème'],
        ['ali@eduplus.tn', 'Calcul Numérique — 7ème'],
        ['rim@eduplus.tn', 'Calcul Numérique — 7ème'],
        ['lina@eduplus.tn', 'Probabilités et Statistiques — 1ère Sec'],
        ['adam@eduplus.tn', 'Électricité et Circuits — 9ème'],
    ];
    let extraEnrollCount = 0;
    for (const [email, title] of extraEnrollments) {
        const student = userMap.get(email);
        const course = courseMap.get(title);
        if (!student || !course) continue;
        const existing = await prisma.enrollment.findFirst({ where: { userId: student.id, courseId: course.id } });
        if (!existing) { await prisma.enrollment.create({ data: { userId: student.id, courseId: course.id } }); extraEnrollCount++; }
    }
    console.log(`✅ Seeded ${extraEnrollCount} additional enrollments`);

    // ═══════════════════════════════════════════════
    // FINAL SUMMARY
    // ═══════════════════════════════════════════════
    console.log('');
    console.log('════════════════════════════════════════════════════════════');
    console.log('🌿 COMPREHENSIVE SEED COMPLETE!');
    console.log('════════════════════════════════════════════════════════════');
    console.log('');
    console.log('📊 Data Summary:');
    console.log(`   Levels: ${academicLevels.length}`);
    console.log(`   Packs: ${Object.values(subjectLists).flat().length + langData.length}`);
    console.log(`   Groups: ${groupsToCreate.length}`);
    console.log(`   Users: 1 admin + ${trainerData.length} trainers + ${students.length} students`);
    console.log(`   Courses: ~18+ (Math, Physics, SVT, Philo, Arabic, English, French)`);
    console.log(`   Enrollments: ${enrollmentPairs.length + extraEnrollments.length}+`);
    console.log(`   Quizzes: ${quizzesToCreate.length} with questions`);
    console.log(`   Quiz Attempts: ${attemptData.length}+ with realistic scores`);
    console.log(`   Lesson Progress: ${progressData.length}+ records`);
    console.log(`   Live Sessions: ${sessionsToCreate.length}`);
    console.log(`   Placement Tests: ${testsToCreate.length}`);
    console.log(`   Notifications: ${notificationsToCreate.length}`);
    console.log(`   Conversations: 3 (2 DMs + 1 group)`);
    console.log('');
    console.log('🔑 All passwords: password123');
    console.log('   Admin:    admin@eduplus.tn');
    console.log('   Trainers: trainer1-4@eduplus.tn');
    console.log('   Students: yassine, amine, mariem, khalil, etc.@eduplus.tn');
    console.log('');
    console.log('🧪 Key Test Scenarios:');
    console.log('   • yassine → Full dashboard + quiz scores + lesson progress + recommendations');
    console.log('   • mariem  → Language student + quiz attempts + AI recommendations');
    console.log('   • khalil  → Bac student + analysis quiz + progression');
    console.log('   • hana    → Needs placement test (UPGRADE recommendation trigger)');
    console.log('   • trainer1 → Courses + quizzes + student monitoring with real data');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
