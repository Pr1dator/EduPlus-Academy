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
    // 1. LEVELS
    // ═══════════════════════════════════════════════
    console.log('📚 Seeding levels...');
    const levelDefs = [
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
        // Language levels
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
    for (const l of levelDefs) {
        const level = await prisma.level.upsert({
            where: { name: l.name },
            update: { order: l.order, category: l.category },
            create: { name: l.name, order: l.order, category: l.category },
        });
        levelMap.set(level.name, level);
    }
    console.log(`✅ Seeded ${levelDefs.length} levels`);

    // ═══════════════════════════════════════════════
    // 2. PACKS
    // ═══════════════════════════════════════════════
    console.log('📦 Seeding packs...');

    const subjectsByCategory: Record<string, string[]> = {
        'PRIMARY': ['Arabe', 'Mathématiques', 'Sciences', 'Étude Islamique'],
        'COLLÈGE': ['Arabe', 'Mathématiques', 'Physique-Chimie', 'SVT', 'Histoire-Géo'],
        'SECOND': ['Arabe', 'Mathématiques', 'Physique-Chimie', 'SVT', 'Histoire-Géo', 'Philosophie', 'Informatique'],
    };

    const iconMap: Record<string, string> = {
        'Arabe': 'book-open', 'Mathématiques': 'brain', 'Sciences': 'microscope',
        'Étude Islamique': 'moon', 'Physique-Chimie': 'bolt', 'SVT': 'dna',
        'Histoire-Géo': 'globe', 'Philosophie': 'feather', 'Informatique': 'cpu',
    };

    const catOffset: Record<string, number> = { 'PRIMARY': 100, 'COLLÈGE': 200, 'SECOND': 300 };

    for (const [cat, subjects] of Object.entries(subjectsByCategory)) {
        for (const subject of subjects) {
            const packId = catOffset[cat] + subjects.indexOf(subject);
            await prisma.pack.upsert({
                where: { id: packId },
                update: { name: subject, category: cat, price: 150.0, icon: iconMap[subject] || 'book' },
                create: {
                    id: packId, name: subject, category: cat, durationMonths: 1, price: 150.0,
                    icon: iconMap[subject] || 'book',
                    description: `Pack de soutien en ${subject} — cycle ${cat.toLowerCase()}.`,
                },
            });
        }
    }

    const langPacks = [
        { id: 400, name: 'Pack Anglais' },
        { id: 401, name: 'Pack Français' },
        { id: 402, name: 'Pack Espagnol' },
        { id: 403, name: 'Pack Allemand' },
        { id: 404, name: 'Pack Italien' },
    ];
    for (const lp of langPacks) {
        await prisma.pack.upsert({
            where: { id: lp.id },
            update: { name: lp.name, category: 'Language', icon: 'languages', price: 150.0 },
            create: {
                id: lp.id, name: lp.name, category: 'Language', durationMonths: 1, price: 150.0,
                icon: 'languages', description: `Apprenez avec nos experts certifiés.`,
            },
        });
    }
    console.log('✅ Seeded packs');

    // ═══════════════════════════════════════════════
    // 3. GROUPS (regular G1 groups for trainers)
    // ═══════════════════════════════════════════════
    //
    // Trainer1 (Math)      → 3 groups: 7ème+201, 9ème+201, Bac+301
    // Trainer2 (Lang)      → 4 groups: AngB1+400, AngB2+400, FrA2+401, FrC1+401
    // Trainer3 (Physique)  → 3 groups: 8ème+202, 9ème+202, Bac+302
    // Trainer4 (Arabe)     → 3 groups: 3ème Prim+100, 7ème+200, 8ème+200
    //
    console.log('🏫 Seeding groups...');
    const groupMap = new Map<string, any>();

    const groupDefs = [
        // Trainer1 — Mathématiques (1 subject, 3 classes)
        { levelName: '7ème Base', name: 'G1', capacity: 10, packId: 201 },
        { levelName: '9ème Base', name: 'G1', capacity: 10, packId: 201 },
        { levelName: 'Bac', name: 'G1', capacity: 10, packId: 301 },
        // Trainer2 — Anglais (2 classes) + Français (2 classes)
        { levelName: 'Anglais B1', name: 'G1', capacity: 10, packId: 400 },
        { levelName: 'Anglais B2', name: 'G1', capacity: 10, packId: 400 },
        { levelName: 'Français A2', name: 'G1', capacity: 10, packId: 401 },
        { levelName: 'Français C1', name: 'G1', capacity: 10, packId: 401 },
        // Trainer3 — Physique-Chimie (1 subject, 3 classes)
        { levelName: '8ème Base', name: 'G1', capacity: 10, packId: 202 },
        { levelName: '9ème Base', name: 'G1', capacity: 10, packId: 202 },
        { levelName: 'Bac', name: 'G1', capacity: 10, packId: 302 },
        // Trainer4 — Arabe (1 subject, 3 classes)
        { levelName: '3ème Primaire', name: 'G1', capacity: 10, packId: 100 },
        { levelName: '7ème Base', name: 'G1', capacity: 10, packId: 200 },
        { levelName: '8ème Base', name: 'G1', capacity: 10, packId: 200 },
    ];

    for (const g of groupDefs) {
        const level = levelMap.get(g.levelName);
        if (!level) { console.warn(`Level not found: ${g.levelName}`); continue; }
        const group = await prisma.group.upsert({
            where: { name_levelId_packId: { name: g.name, levelId: level.id, packId: g.packId } },
            update: { capacity: g.capacity },
            create: { name: g.name, levelId: level.id, capacity: g.capacity, packId: g.packId },
        });
        groupMap.set(`${g.levelName}:${g.name}:${g.packId}`, group);
    }
    console.log(`✅ Seeded ${groupDefs.length} regular groups`);

    // ═══════════════════════════════════════════════
    // 4. USERS — Admin + 4 Trainers
    // ═══════════════════════════════════════════════
    console.log('👤 Seeding users...');

    const admin = await prisma.user.upsert({
        where: { email: 'admin@eduplus.tn' },
        update: {},
        create: {
            email: 'admin@eduplus.tn', password: passwordHash, fullName: 'System Admin',
            role: Role.ADMIN, isVerified: true, isPaymentVerified: true,
            phone: '+216 40 507 793', bio: 'Administrateur principal de la plateforme EduPlus Academy.',
        },
    });

    const trainerDefs = [
        { email: 'trainer1@eduplus.tn', fullName: 'Ahmed Ben Ali', bio: 'Expert en Mathématiques — 10 ans d\'expérience dans l\'enseignement des cycles collège et secondaire.', phone: '+216 22 111 111' },
        { email: 'trainer2@eduplus.tn', fullName: 'Sarah Mansour', bio: 'Spécialiste en langues anglaise et française. Certifiée TEFL et DELF C2.', phone: '+216 22 222 222' },
        { email: 'trainer3@eduplus.tn', fullName: 'Mehdi Chaouachi', bio: 'Professeur de Physique-Chimie. Ingénieur de formation, passionné par la pédagogie scientifique.', phone: '+216 22 333 333' },
        { email: 'trainer4@eduplus.tn', fullName: 'Fatma Gharbi', bio: 'Enseignante d\'Arabe — spécialiste cycle primaire et collège, agrégée de lettres arabes.', phone: '+216 22 444 444' },
    ];

    for (const t of trainerDefs) {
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

    // ═══════════════════════════════════════════════
    // 5. TRAINER SPECIALIZATIONS
    // ═══════════════════════════════════════════════
    console.log('🎯 Seeding trainer specializations...');

    interface SpecDef {
        trainerId: number;
        subject?: string;
        language?: string;
        languageLevel?: LanguageLevel;
        groupKeys: string[];
    }

    const specDefs: SpecDef[] = [];

    if (trainer1) {
        specDefs.push({
            trainerId: trainer1.id,
            subject: 'Mathématiques',
            groupKeys: ['7ème Base:G1:201', '9ème Base:G1:201', 'Bac:G1:301'],
        });
    }
    if (trainer2) {
        specDefs.push({
            trainerId: trainer2.id,
            language: 'Anglais',
            groupKeys: ['Anglais B1:G1:400', 'Anglais B2:G1:400'],
        });
        specDefs.push({
            trainerId: trainer2.id,
            language: 'Français',
            groupKeys: ['Français A2:G1:401', 'Français C1:G1:401'],
        });
    }
    if (trainer3) {
        specDefs.push({
            trainerId: trainer3.id,
            subject: 'Physique-Chimie',
            groupKeys: ['8ème Base:G1:202', '9ème Base:G1:202', 'Bac:G1:302'],
        });
    }
    if (trainer4) {
        specDefs.push({
            trainerId: trainer4.id,
            subject: 'Arabe',
            groupKeys: ['3ème Primaire:G1:100', '7ème Base:G1:200', '8ème Base:G1:200'],
        });
    }

    for (const spec of specDefs) {
        const groupObjs = spec.groupKeys.map(k => groupMap.get(k)).filter(Boolean);
        const existing = await prisma.trainerSpecialization.findFirst({
            where: {
                trainerId: spec.trainerId,
                subject: spec.subject || null,
                language: spec.language || null,
                languageLevel: spec.languageLevel || null,
            },
        });
        if (existing) {
            await prisma.trainerSpecialization.update({
                where: { id: existing.id },
                data: { groups: { set: groupObjs.map((g: any) => ({ id: g.id })) } },
            });
        } else {
            await prisma.trainerSpecialization.create({
                data: {
                    trainerId: spec.trainerId,
                    subject: spec.subject || null,
                    language: spec.language || null,
                    languageLevel: spec.languageLevel || null,
                    groups: { connect: groupObjs.map((g: any) => ({ id: g.id })) },
                },
            });
        }
    }
    console.log(`✅ Seeded ${specDefs.length} trainer specializations`);

    // ═══════════════════════════════════════════════
    // 6. STUDENTS (20 students — diverse profiles)
    // ═══════════════════════════════════════════════
    console.log('👩‍🎓 Seeding students...');

    const level7 = levelMap.get('7ème Base');
    const level8 = levelMap.get('8ème Base');
    const level9 = levelMap.get('9ème Base');
    const bac = levelMap.get('Bac');
    const prim3 = levelMap.get('3ème Primaire');

    interface StudentDef {
        email: string;
        fullName: string;
        phone: string;
        studentGoal: string;
        selectedLevelId: number | null;
        isVerified: boolean;
        isPaymentVerified: boolean;
        groupKeys: string[];  // regular group connections
        subscriptions: { packId: number; type: 'GROUP' | 'INDIVIDUAL'; price: number; status: string }[];
        languageTests?: { language: string; score: number; assignedLevel: string }[];
        // Individual groups to create (for INDIVIDUAL subs)
        individualGroups?: { levelName: string; packId: number }[];
    }

    const students: StudentDef[] = [
        // ── ACADEMIC GROUP STUDENTS ──
        {
            email: 'yassine@eduplus.tn', fullName: 'Yassine Karray', phone: '+216 55 001 001',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:201', '7ème Base:G1:200'],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
        },
        {
            email: 'salma@eduplus.tn', fullName: 'Salma Trabelsi', phone: '+216 55 002 002',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:200'],
            subscriptions: [{ packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' }],
        },
        {
            email: 'ali@eduplus.tn', fullName: 'Ali Hamdi', phone: '+216 55 003 003',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['7ème Base:G1:201'],
            subscriptions: [{ packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' }],
        },
        {
            email: 'nour@eduplus.tn', fullName: 'Nour Ben Salah', phone: '+216 55 004 004',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['8ème Base:G1:202', '8ème Base:G1:200'],
            subscriptions: [
                { packId: 202, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 200, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
        },
        {
            email: 'adam@eduplus.tn', fullName: 'Adam Jebali', phone: '+216 55 005 005',
            studentGoal: 'ACADEMIC', selectedLevelId: level9?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['9ème Base:G1:201', '9ème Base:G1:202'],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 202, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
        },
        {
            email: 'rim@eduplus.tn', fullName: 'Rim Maalej', phone: '+216 55 006 006',
            studentGoal: 'ACADEMIC', selectedLevelId: level9?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['9ème Base:G1:202'],
            subscriptions: [{ packId: 202, type: 'GROUP', price: 150, status: 'ACTIVE' }],
        },
        {
            email: 'lina@eduplus.tn', fullName: 'Lina Gueddiche', phone: '+216 55 007 007',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Bac:G1:301', 'Bac:G1:302'],
            subscriptions: [
                { packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 302, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
        },
        {
            email: 'khalil@eduplus.tn', fullName: 'Khalil Belhaj', phone: '+216 55 008 008',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Bac:G1:301'],
            subscriptions: [{ packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' }],
        },
        {
            email: 'ayoub@eduplus.tn', fullName: 'Ayoub Belkhir', phone: '+216 55 009 009',
            studentGoal: 'ACADEMIC', selectedLevelId: prim3?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['3ème Primaire:G1:100'],
            subscriptions: [{ packId: 100, type: 'GROUP', price: 150, status: 'ACTIVE' }],
        },

        // ── ACADEMIC INDIVIDUAL STUDENTS (with individual groups) ──
        {
            email: 'amine@eduplus.tn', fullName: 'Amine Bouaziz', phone: '+216 55 010 010',
            studentGoal: 'ACADEMIC', selectedLevelId: level7?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: [],  // will use individual group
            subscriptions: [{ packId: 201, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' }],
            individualGroups: [{ levelName: '7ème Base', packId: 201 }],
        },
        {
            email: 'omar@eduplus.tn', fullName: 'Omar Hammami', phone: '+216 55 011 011',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: [],
            subscriptions: [{ packId: 202, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' }],
            individualGroups: [{ levelName: '8ème Base', packId: 202 }],
        },
        {
            email: 'mehdi.student@eduplus.tn', fullName: 'Mehdi Riahi', phone: '+216 55 012 012',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: [],
            subscriptions: [{ packId: 302, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' }],
            individualGroups: [{ levelName: 'Bac', packId: 302 }],
        },

        // ── LANGUAGE STUDENTS ──
        {
            email: 'mariem@eduplus.tn', fullName: 'Mariem Chaabane', phone: '+216 55 013 013',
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
            ],
        },
        {
            email: 'wael@eduplus.tn', fullName: 'Wael Guesmi', phone: '+216 55 014 014',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: [],  // individual language student
            subscriptions: [{ packId: 400, type: 'INDIVIDUAL', price: 600, status: 'ACTIVE' }],
            languageTests: [{ language: 'ENGLISH', score: 88, assignedLevel: 'B2' }],
            individualGroups: [{ levelName: 'Anglais B2', packId: 400 }],
        },
        {
            email: 'amira@eduplus.tn', fullName: 'Amira Souissi', phone: '+216 55 015 015',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Français C1:G1:401'],
            subscriptions: [{ packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' }],
            languageTests: [{ language: 'FRENCH', score: 93, assignedLevel: 'C1' }],
        },

        // ── MIXED STUDENTS (academic + language) ──
        {
            email: 'yasmine@eduplus.tn', fullName: 'Yasmine Dridi', phone: '+216 55 016 016',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['Bac:G1:301', 'Français C1:G1:401'],
            subscriptions: [
                { packId: 301, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [{ language: 'FRENCH', score: 91, assignedLevel: 'C1' }],
        },
        {
            email: 'sami@eduplus.tn', fullName: 'Sami Touati', phone: '+216 55 017 017',
            studentGoal: 'ACADEMIC', selectedLevelId: level9?.id || null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: ['9ème Base:G1:201', 'Anglais B1:G1:400'],
            subscriptions: [
                { packId: 201, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 400, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [{ language: 'ENGLISH', score: 65, assignedLevel: 'B1' }],
        },

        // ── EDGE CASES ──
        {
            email: 'rania@eduplus.tn', fullName: 'Rania Sfar', phone: '+216 55 018 018',
            studentGoal: 'ACADEMIC', selectedLevelId: level8?.id || null,
            isVerified: true, isPaymentVerified: false,
            groupKeys: [],
            subscriptions: [{ packId: 202, type: 'GROUP', price: 150, status: 'PENDING' }],
        },
        {
            email: 'ines@eduplus.tn', fullName: 'Ines Mzoughi', phone: '+216 55 019 019',
            studentGoal: 'ACADEMIC', selectedLevelId: bac?.id || null,
            isVerified: false, isPaymentVerified: false,
            groupKeys: [],
            subscriptions: [{ packId: 301, type: 'INDIVIDUAL', price: 600, status: 'PENDING' }],
        },
        {
            email: 'hana@eduplus.tn', fullName: 'Hana Ferjani', phone: '+216 55 020 020',
            studentGoal: 'LANGUAGES', selectedLevelId: null,
            isVerified: true, isPaymentVerified: true,
            groupKeys: [],
            subscriptions: [
                { packId: 400, type: 'GROUP', price: 150, status: 'ACTIVE' },
                { packId: 401, type: 'GROUP', price: 150, status: 'ACTIVE' },
            ],
            languageTests: [],  // needs placement test!
        },
    ];

    const userMap = new Map<string, any>();
    userMap.set('admin@eduplus.tn', admin);
    if (trainer1) userMap.set('trainer1@eduplus.tn', trainer1);
    if (trainer2) userMap.set('trainer2@eduplus.tn', trainer2);
    if (trainer3) userMap.set('trainer3@eduplus.tn', trainer3);
    if (trainer4) userMap.set('trainer4@eduplus.tn', trainer4);

    for (const s of students) {
        const user = await prisma.user.upsert({
            where: { email: s.email },
            update: {
                fullName: s.fullName, phone: s.phone, studentGoal: s.studentGoal,
                selectedLevelId: s.selectedLevelId, isVerified: s.isVerified, isPaymentVerified: s.isPaymentVerified,
            },
            create: {
                email: s.email, password: passwordHash, fullName: s.fullName,
                role: Role.STUDENT, isVerified: s.isVerified, isPaymentVerified: s.isPaymentVerified,
                phone: s.phone, studentGoal: s.studentGoal, selectedLevelId: s.selectedLevelId,
                hasPassedPlacementTest: (s.languageTests && s.languageTests.length > 0) || false,
            },
        });
        userMap.set(s.email, user);

        // Connect to regular groups
        for (const gk of s.groupKeys) {
            const group = groupMap.get(gk);
            if (group) {
                await prisma.user.update({
                    where: { id: user.id },
                    data: { groups: { connect: { id: group.id } } },
                }).catch(() => {});
                await prisma.group.update({
                    where: { id: group.id },
                    data: { currentCount: { increment: 1 } },
                }).catch(() => {});
            }
        }

        // Create INDIVIDUAL groups for students with individual subscriptions
        if (s.individualGroups) {
            for (const ig of s.individualGroups) {
                const level = levelMap.get(ig.levelName);
                if (!level) continue;
                const indGroupName = `IND-${user.id}`;
                const existingIndGroup = await prisma.group.findFirst({
                    where: { name: indGroupName, levelId: level.id, packId: ig.packId },
                });
                let indGroup;
                if (existingIndGroup) {
                    indGroup = existingIndGroup;
                } else {
                    indGroup = await prisma.group.create({
                        data: {
                            name: indGroupName,
                            levelId: level.id,
                            packId: ig.packId,
                            capacity: 1,
                            isIndividual: true,
                            currentCount: 1,
                        },
                    });
                }
                await prisma.user.update({
                    where: { id: user.id },
                    data: { groups: { connect: { id: indGroup.id } } },
                }).catch(() => {});
                groupMap.set(`${ig.levelName}:${indGroupName}:${ig.packId}`, indGroup);
            }
        }

        // Subscriptions
        for (const sub of s.subscriptions) {
            const existing = await prisma.userSubscription.findFirst({
                where: { userId: user.id, packId: sub.packId },
            });
            if (!existing) {
                await prisma.userSubscription.create({
                    data: { userId: user.id, packId: sub.packId, type: sub.type, price: sub.price, status: sub.status },
                });
            }
        }

        // Language test results
        if (s.languageTests) {
            for (const lt of s.languageTests) {
                const existing = await prisma.languageTestResult.findFirst({
                    where: { userId: user.id, language: lt.language },
                });
                if (!existing) {
                    await prisma.languageTestResult.create({
                        data: { userId: user.id, language: lt.language, score: lt.score, assignedLevel: lt.assignedLevel, verifiedAt: daysAgo(15) },
                    });
                }
            }
        }
    }
    console.log(`✅ Seeded ${students.length} students (with individual groups)`);

    // ═══════════════════════════════════════════════
    // 7. COURSES WITH RICH CONTENT
    // ═══════════════════════════════════════════════
    console.log('📖 Seeding courses with rich content...');

    // ── Unsplash thumbnail URLs ──
    const THUMB = {
        arabicCalligraphy: 'https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=600',
        mathChalkboard: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=600',
        physicsLab: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600',
        englishBooks: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600',
        frenchCafe: 'https://images.unsplash.com/photo-1549490349-8643362247b5?w=600',
        classroom: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600',
        studyDesk: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600',
        library: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=600',
        writing: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=600',
        science: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=600',
        algebra: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600',
        electronics: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600',
    };

    // ── Reusable image URLs for lessons ──
    const IMG = {
        arabicKids: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800',
        grammarChart: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=800',
        mathGraph: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800',
        labExperiment: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800',
        circuitBoard: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800',
        bookStack: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800',
        writingPen: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800',
        forces: 'https://images.unsplash.com/photo-1507413245164-6160d8298b31?w=800',
        optics: 'https://images.unsplash.com/photo-1516339901601-2e1b62dc0c45?w=800',
        englishClass: 'https://images.unsplash.com/photo-1524178232363-1fb28f74b0cd?w=800',
        frenchClass: 'https://images.unsplash.com/photo-1549490349-8643362247b5?w=800',
    };

    // ── PDF URLs ──
    const PDF = {
        worksheet: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
        grammar: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    };

    // ── YouTube educational video URLs ──
    const VIDEO = {
        arabicReading: 'https://www.youtube.com/watch?v=ria37d9mInY',
        arabicGrammar: 'https://www.youtube.com/watch?v=SHiYR7asOLk',
        arabicWriting: 'https://www.youtube.com/watch?v=Yc9M_x8n8EE',
        mathEquations: 'https://www.youtube.com/watch?v=pTnEPouGXD4',
        mathFunctions: 'https://www.youtube.com/watch?v=HnxIcF09Dz4',
        mathAnalysis: 'https://www.youtube.com/watch?v=7BkcNLOf5aE',
        physicsForces: 'https://www.youtube.com/watch?v=kKKM8Y-u7ds',
        physicsOptics: 'https://www.youtube.com/watch?v=Oh4m8Ees-3Q',
        physicsElectric: 'https://www.youtube.com/watch?v=mc979OhitAg',
        englishB1: 'https://www.youtube.com/watch?v=juKd26qkNAw',
        englishB2: 'https://www.youtube.com/watch?v=jTHEAJOkZNg',
        frenchA2: 'https://www.youtube.com/watch?v=UsLHGeBjFxE',
        frenchC1: 'https://www.youtube.com/watch?v=RZgIjHBAjJU',
    };

    interface SeedLesson {
        title: string;
        type: LessonType;
        content?: string;
        url?: string;
        order: number;
    }
    interface SeedModule {
        title: string;
        order: number;
        lessons: SeedLesson[];
    }
    interface SeedCourse {
        title: string;
        description: string;
        authorEmail: string;
        levelName: string;
        packId: number;
        category: string;
        subject?: string;
        language?: string;
        languageLevel?: LanguageLevel;
        type: CourseType;
        thumbnailUrl: string;
        groupKeys: string[];
        modules: SeedModule[];
    }

    const courseDefs: SeedCourse[] = [
        // ════════════════════════════════════════════
        // TRAINER 4 (Fatma) — ARABE  (Primaire + Collège)
        // ════════════════════════════════════════════
        {
            title: 'القراءة والفهم — الثالثة ابتدائي',
            description: 'دروس في القراءة والفهم مع نصوص وتمارين تفاعلية للسنة الثالثة ابتدائي. يتعلم التلميذ مهارات القراءة والاستيعاب.',
            authorEmail: 'trainer4@eduplus.tn',
            levelName: '3ème Primaire', packId: 100,
            category: 'Scientifique', subject: 'Arabe', type: CourseType.CLASS,
            thumbnailUrl: THUMB.arabicCalligraphy,
            groupKeys: ['3ème Primaire:G1:100'],
            modules: [
                {
                    title: 'الوحدة الأولى: تعلّم القراءة', order: 1,
                    lessons: [
                        {
                            title: 'نص القراءة: يوم في المدرسة', type: LessonType.TEXT, order: 1,
                            content: `في صباح يومٍ جميل، استيقظ أحمد باكراً وارتدى ملابسه المدرسيّة. غسل وجهه ونظّف أسنانه، ثمّ جلس مع عائلته لتناول الفطور. قالت له أمّه: "لا تنسَ حقيبتك يا أحمد!" فأجابها: "شكراً يا أمّي، لقد حضّرت كلّ شيء."\n\nذهب أحمد إلى المدرسة ماشياً مع صديقه سامي. كان الطقس لطيفاً والشمس مشرقة. وصلا إلى المدرسة قبل الجرس. دخل أحمد الفصل وجلس في مكانه. بدأت المعلّمة الدرس بقراءة قصّة جميلة عن الصداقة والتعاون.\n\nفي حصّة الرياضيات، تعلّم أحمد جمع الأعداد. كان سعيداً لأنّه أجاب عن جميع الأسئلة بشكلٍ صحيح. وفي الاستراحة، لعب مع أصدقائه في ساحة المدرسة.\n\n📝 أسئلة الفهم:\n١. متى استيقظ أحمد؟\n٢. مع مَن ذهب إلى المدرسة؟\n٣. ماذا قالت له أمّه؟\n٤. ماذا تعلّم في حصّة الرياضيات؟`,
                        },
                        {
                            title: 'صور تعليمية: الحياة المدرسية', type: LessonType.IMAGE, order: 2,
                            url: IMG.arabicKids,
                        },
                        {
                            title: 'فيديو: تعلّم القراءة العربية', type: LessonType.VIDEO, order: 3,
                            url: VIDEO.arabicReading,
                        },
                        {
                            title: 'تمارين المفردات', type: LessonType.TEXT, order: 4,
                            content: `🔤 تمارين المفردات الجديدة:\n\n١. أكمل الجملة بالكلمة المناسبة:\n   أ. استيقظ أحمد _____ (باكراً / متأخّراً)\n   ب. كان الطقس _____ (بارداً / لطيفاً)\n   ج. لعب أحمد مع _____ في الساحة (أصدقائه / إخوته)\n\n٢. اربط الكلمة بمعناها:\n   • باكراً ← مبكّراً\n   • مشرقة ← ساطعة\n   • الاستراحة ← وقت الراحة\n   • ساحة ← فناء\n\n٣. كوّن جملة مفيدة من الكلمات التالية:\n   أ. المدرسة - إلى - ذهب - أحمد\n   ب. القراءة - أحبّ - العربية\n   ج. الأصدقاء - مع - نلعب`,
                        },
                    ],
                },
                {
                    title: 'الوحدة الثانية: الفهم والاستيعاب', order: 2,
                    lessons: [
                        {
                            title: 'نص: الفلاح والشجرة', type: LessonType.TEXT, order: 1,
                            content: `كان هناك فلاّحٌ طيّب يعيش في قرية صغيرة. كان يحبّ الأرض والزراعة كثيراً. في كلّ صباح، كان يذهب إلى حقله ويسقي الأشجار والنباتات.\n\nذات يوم، زرع الفلاّح شجرة صغيرة في وسط حقله. اعتنى بها كلّ يوم: سقاها بالماء وحماها من الرياح. مرّت الأيام والأسابيع، وبدأت الشجرة تكبر وتكبر.\n\nبعد سنوات، أصبحت الشجرة كبيرة وجميلة. أعطت ثماراً لذيذة وظلّاً واسعاً. جلس الفلاّح تحتها وقال: "الصبر مفتاح النجاح. كلّ عمل جيّد يحتاج وقتاً ليُثمر."\n\nجاء أهل القرية وأعجبوا بالشجرة الكبيرة. شكروا الفلاّح على صبره واجتهاده. ومنذ ذلك اليوم، أصبحت الشجرة رمزاً للصبر والعمل الجادّ في القرية.\n\n📝 أسئلة الفهم:\n١. أين كان يعيش الفلاّح؟\n٢. ماذا كان يفعل كلّ صباح؟\n٣. ماذا حدث بعد سنوات؟\n٤. ما هي العبرة من القصّة؟\n٥. صف شخصية الفلاّح بكلماتك.`,
                        },
                        {
                            title: 'ورقة عمل: تمارين الفهم', type: LessonType.PDF, order: 2,
                            url: PDF.worksheet,
                        },
                        {
                            title: 'تمارين أكمل الفراغ', type: LessonType.TEXT, order: 3,
                            content: `✏️ أكمل الفراغات بالكلمة المناسبة:\n\n١. كان الفلاّح يعيش في _____ صغيرة. (مدينة / قرية / غابة)\n٢. زرع الفلاّح _____ في حقله. (وردة / شجرة / حجراً)\n٣. اعتنى بها كلّ _____ . (أسبوع / شهر / يوم)\n٤. أعطت الشجرة _____ لذيذة. (أوراقاً / ثماراً / أزهاراً)\n٥. "_____ مفتاح النجاح" (الكسل / الصبر / الحظّ)\n\n✏️ أجب بصحيح أو خطأ:\n١. الفلاّح لا يحبّ الزراعة. (خطأ)\n٢. الشجرة كبرت بسرعة في يوم واحد. (خطأ)\n٣. أهل القرية شكروا الفلاّح. (صحيح)\n٤. الصبر مهمّ في الحياة. (صحيح)`,
                        },
                    ],
                },
                {
                    title: 'الوحدة الثالثة: الإملاء والخطّ', order: 3,
                    lessons: [
                        {
                            title: 'قواعد الإملاء: الهمزة', type: LessonType.TEXT, order: 1,
                            content: `📖 درس الإملاء: الهمزة في أوّل الكلمة\n\nالهمزة حرفٌ من حروف اللغة العربية. تُكتب الهمزة في أوّل الكلمة على الألف.\n\n🔵 همزة القطع: تُنطق دائماً وتُكتب فوق الألف (أ) أو تحتها (إ)\n   أمثلة: أحمد — إبراهيم — أمّي — إنسان — أكل — إلى\n\n🔵 همزة الوصل: تُنطق في أوّل الكلام فقط، وتُكتب بدون همزة (ا)\n   أمثلة: استيقظ — انتبه — اسمع — استراحة — ابن — اثنان\n\n✏️ تمارين:\n١. ضع همزة القطع أو الوصل:\n   _حمد — _ستيقظ — _كتب — _سمع — _نتبه\n\n٢. اكتب ثلاث كلمات تبدأ بهمزة قطع:\n   _____ ، _____ ، _____\n\n٣. اكتب ثلاث كلمات تبدأ بهمزة وصل:\n   _____ ، _____ ، _____`,
                        },
                        {
                            title: 'نماذج الخطّ العربي', type: LessonType.IMAGE, order: 2,
                            url: IMG.grammarChart,
                        },
                        {
                            title: 'نصّ الإملاء التطبيقي', type: LessonType.TEXT, order: 3,
                            content: `📝 نصّ الإملاء:\n\nاستمع إلى النصّ ثمّ اكتبه:\n\n"في أحد الأيّام، ذهبت أمينة إلى السوق مع أمّها. اشترتا خضراوات وفواكه طازجة. رأت أمينة إبراهيم صديقها في السوق. سألته: أين تذهب يا إبراهيم؟ أجاب: أذهب إلى المكتبة لأشتري كتاباً جديداً."\n\n✅ الكلمات المهمّة:\n• أحد (همزة قطع)\n• أمينة (همزة قطع)\n• اشترتا (همزة وصل)\n• إبراهيم (همزة قطع)\n• أين (همزة قطع)\n• أذهب (همزة قطع)\n• أشتري (همزة قطع)`,
                        },
                    ],
                },
            ],
        },
        {
            title: 'قواعد النحو — السابعة أساسي',
            description: 'دروس شاملة في قواعد النحو العربي للسنة السابعة: المبتدأ والخبر، الفعل وأنواعه، الجملة الاسمية والفعلية.',
            authorEmail: 'trainer4@eduplus.tn',
            levelName: '7ème Base', packId: 200,
            category: 'Scientifique', subject: 'Arabe', type: CourseType.CLASS,
            thumbnailUrl: THUMB.writing,
            groupKeys: ['7ème Base:G1:200'],
            modules: [
                {
                    title: 'المبتدأ والخبر', order: 1,
                    lessons: [
                        {
                            title: 'درس: الجملة الاسمية', type: LessonType.TEXT, order: 1,
                            content: `📖 الجملة الاسمية: المبتدأ والخبر\n\nتتكوّن الجملة الاسمية من ركنين أساسيين:\n\n🔵 المبتدأ: هو الاسم الذي نبدأ به الجملة ونتحدّث عنه. يكون مرفوعاً دائماً.\n   أمثلة: الطالبُ مجتهد — السماءُ صافية — محمّدٌ كريم\n\n🔵 الخبر: هو ما نُخبر به عن المبتدأ. يكون مرفوعاً دائماً.\n   أمثلة: الطالب مجتهدٌ — السماء صافيةٌ — محمّد كريمٌ\n\n📌 أنواع الخبر:\n١. خبر مفرد: كلمة واحدة → "الجوُّ جميلٌ"\n٢. خبر جملة فعلية: فعل + فاعل → "الطالبُ يدرسُ"\n٣. خبر جملة اسمية: مبتدأ + خبر → "البيتُ بابُه واسعٌ"\n٤. خبر شبه جملة: جار ومجرور أو ظرف → "الكتابُ على الطاولةِ"\n\n📌 الإعراب النموذجي:\nالعلمُ نورٌ\n• العلمُ: مبتدأ مرفوع وعلامة رفعه الضمّة الظاهرة\n• نورٌ: خبر مرفوع وعلامة رفعه الضمّة الظاهرة\n\n✏️ تمارين:\nحدّد المبتدأ والخبر في الجمل التالية:\n١. الشمسُ ساطعةٌ\n٢. التلميذُ يكتبُ الدرسَ\n٣. الحديقةُ أزهارُها جميلةٌ\n٤. القططُ في الحديقةِ`,
                        },
                        {
                            title: 'فيديو: شرح النحو العربي', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.arabicGrammar,
                        },
                        {
                            title: 'تمارين تطبيقية', type: LessonType.TEXT, order: 3,
                            content: `✏️ التمرين الأوّل: أعرب ما تحته خطّ\n\n١. السماءُ صافيةٌ اليوم.\n٢. المعلّمُ يشرحُ الدرسَ.\n٣. الكتابُ فوق المكتبِ.\n٤. تونسُ بلدٌ جميلٌ.\n\n✏️ التمرين الثاني: أكمل بالخبر المناسب\n١. التلميذ _____ (مفرد)\n٢. الطائر _____ (جملة فعلية)\n٣. البحر _____ (شبه جملة)\n\n✏️ التمرين الثالث: حوّل الجمل الآتية من فعلية إلى اسمية\n١. يلعبُ الأطفالُ في الحديقة → _____\n٢. تُشرقُ الشمسُ صباحاً → _____\n٣. يزرعُ الفلاّحُ الأرضَ → _____`,
                        },
                    ],
                },
                {
                    title: 'الفعل وأنواعه', order: 2,
                    lessons: [
                        {
                            title: 'درس: الفعل الماضي والمضارع والأمر', type: LessonType.TEXT, order: 1,
                            content: `📖 الفعل وأنواعه\n\nالفعل هو كلمة تدلّ على حدوث شيء في زمن معيّن. ينقسم إلى ثلاثة أنواع:\n\n🔵 الفعل الماضي: يدلّ على حدث وقع قبل زمن التكلّم. مبنيّ دائماً.\n   أمثلة: كتبَ — درسَ — ذهبَ — جلسَ — قرأَ — أكلَ\n   التصريف: كتبتُ — كتبتَ — كتبتِ — كتبَ — كتبَت — كتبنا — كتبوا\n\n🔵 الفعل المضارع: يدلّ على حدث يقع في الحاضر أو المستقبل. يبدأ بأحرف "نأتي" (ن، أ، ت، ي).\n   أمثلة: يكتبُ — يدرسُ — يذهبُ — يجلسُ — يقرأُ\n   الإعراب: مرفوع بالضمّة (ما لم يُسبق بناصب أو جازم)\n\n🔵 فعل الأمر: يدلّ على طلب القيام بعمل. مبنيّ دائماً.\n   أمثلة: اُكتبْ — اُدرسْ — اِذهبْ — اِجلسْ — اِقرأْ\n\n📌 جدول التصريف:\n| الماضي | المضارع | الأمر |\n|--------|---------|-------|\n| كتبَ   | يكتبُ  | اُكتبْ |\n| درسَ   | يدرسُ  | اُدرسْ |\n| قرأَ   | يقرأُ  | اِقرأْ |\n| جلسَ   | يجلسُ  | اِجلسْ |`,
                        },
                        {
                            title: 'جدول تصريف الأفعال', type: LessonType.IMAGE, order: 2,
                            url: IMG.grammarChart,
                        },
                        {
                            title: 'تمارين: صرّف الأفعال', type: LessonType.TEXT, order: 3,
                            content: `✏️ التمرين: صرّف الأفعال التالية في الأزمنة الثلاثة\n\n١. فَهِمَ:\n   • الماضي: فهمَ — فهمتُ — فهمنا — فهموا\n   • المضارع: يفهمُ — أفهمُ — نفهمُ — يفهمون\n   • الأمر: اِفهمْ\n\n٢. صرّف بنفسك:\n   • عَمِلَ: _____ / _____ / _____\n   • سَمِعَ: _____ / _____ / _____\n   • لَعِبَ: _____ / _____ / _____\n\n٣. استخرج الأفعال من النصّ التالي وحدّد نوعها:\n"ذهب أحمد إلى المكتبة. يقرأ كتاباً عن التاريخ. قال لصديقه: اقرأ هذا الكتاب!"`,
                        },
                    ],
                },
            ],
        },
        {
            title: 'التعبير الكتابي — الثامنة أساسي',
            description: 'تقنيات التعبير الكتابي والإنشاء: كيفية كتابة الفقرة والمقال مع تمارين تطبيقية للسنة الثامنة.',
            authorEmail: 'trainer4@eduplus.tn',
            levelName: '8ème Base', packId: 200,
            category: 'Scientifique', subject: 'Arabe', type: CourseType.CLASS,
            thumbnailUrl: THUMB.library,
            groupKeys: ['8ème Base:G1:200'],
            modules: [
                {
                    title: 'أساليب التعبير', order: 1,
                    lessons: [
                        {
                            title: 'درس: بناء الفقرة', type: LessonType.TEXT, order: 1,
                            content: `📖 كيفية بناء فقرة متماسكة\n\nالفقرة هي مجموعة من الجمل المترابطة التي تتناول فكرة واحدة. تتكوّن الفقرة الجيّدة من:\n\n🔵 الجملة الافتتاحية: تقدّم الفكرة الرئيسية\n🔵 الجمل الداعمة: توضّح وتشرح الفكرة بالأمثلة والأدلّة\n🔵 الجملة الختامية: تلخّص الفكرة أو تقدّم استنتاجاً\n\n📌 أدوات الربط المهمّة:\n• الإضافة: و، ثمّ، كذلك، أيضاً، فضلاً عن\n• التعليل: لأنّ، إذ، بسبب، نظراً لـ\n• المقارنة: لكن، غير أنّ، بينما، في حين\n• الاستنتاج: لذلك، إذن، وهكذا، من هنا\n\n📌 نموذج فقرة:\n"القراءة مفتاح المعرفة والثقافة. فهي تُثري العقل بالأفكار الجديدة وتُوسّع آفاق الإنسان. كذلك، تساعد القراءة على تحسين مهارات الكتابة والتعبير. فضلاً عن ذلك، تُعدّ وسيلة ممتعة لقضاء أوقات الفراغ. لذلك، يجب علينا تخصيص وقت يومي للقراءة."\n\n✏️ تمرين: اكتب فقرة من 5 جمل عن أهمّية الرياضة.`,
                        },
                        {
                            title: 'فيديو: ورشة الكتابة الإبداعية', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.arabicWriting,
                        },
                        {
                            title: 'مواضيع للتمرّن', type: LessonType.TEXT, order: 3,
                            content: `✏️ مواضيع التعبير الكتابي:\n\n📝 الموضوع ١: صف يوماً قضيته في الطبيعة\nالمطلوب: فقرتان (8-10 أسطر)\n• الفقرة الأولى: وصف المكان والطقس\n• الفقرة الثانية: الأنشطة والمشاعر\n\n📝 الموضوع ٢: اكتب رسالة إلى صديقك تدعوه لزيارة مدينتك\nالمطلوب: 3 فقرات\n• المقدّمة: التحيّة وسبب الرسالة\n• العرض: وصف المدينة ومعالمها\n• الخاتمة: التأكيد على الدعوة\n\n📝 الموضوع ٣: ما هي مهنة أحلامك؟ ولماذا؟\nالمطلوب: فقرتان\n• سبب اختيارك\n• كيف ستحقّق حلمك`,
                        },
                    ],
                },
                {
                    title: 'كتابة المقال', order: 2,
                    lessons: [
                        {
                            title: 'درس: هيكلة المقال', type: LessonType.TEXT, order: 1,
                            content: `📖 هيكلة المقال\n\nيتكوّن المقال من ثلاثة أجزاء رئيسية:\n\n🔵 المقدّمة (التمهيد):\n• تقديم الموضوع بطريقة جذّابة\n• طرح الإشكالية أو السؤال المحوري\n• الإعلان عن خطّة المقال\n\n🔵 العرض (الجوهر):\n• تطوير الأفكار الرئيسية في فقرات منفصلة\n• دعم كلّ فكرة بالأمثلة والحجج\n• استخدام أدوات الربط لضمان التماسك\n\n🔵 الخاتمة:\n• تلخيص أهمّ الأفكار\n• تقديم رأي شخصي أو استنتاج\n• فتح آفاق جديدة للتفكير\n\n📌 نصائح ذهبية:\n✅ ابدأ بمسودّة قبل الكتابة النهائية\n✅ استعمل لغة سليمة وتجنّب التكرار\n✅ راجع المقال بعد كتابته\n✅ انتبه إلى علامات الترقيم والإملاء`,
                        },
                        {
                            title: 'ملفّ PDF: نماذج مقالات', type: LessonType.PDF, order: 2,
                            url: PDF.worksheet,
                        },
                        {
                            title: 'تطبيق: اكتب مقالاً', type: LessonType.TEXT, order: 3,
                            content: `✏️ التطبيق: اكتب مقالاً عن الموضوع التالي\n\n"دور التكنولوجيا في التعليم"\n\nالمطلوب: مقال من 3 فقرات (15-20 سطراً)\n\n📌 عناصر المساعدة:\n• المقدّمة: التكنولوجيا أصبحت جزءاً من حياتنا اليومية...\n• العرض:\n  ○ فوائد التكنولوجيا في التعليم (الإنترنت، الفيديوهات التعليمية)\n  ○ سلبيات الإفراط في استعمالها (الإدمان، ضعف التواصل)\n• الخاتمة: رأيك الشخصي والحلول المقترحة\n\n📌 أدوات الربط المقترحة:\nمن جهة... ومن جهة أخرى... — بالإضافة إلى... — على الرغم من... — في الختام...`,
                        },
                    ],
                },
            ],
        },

        // ════════════════════════════════════════════
        // TRAINER 1 (Ahmed) — MATHÉMATIQUES (Collège + Bac)
        // ════════════════════════════════════════════
        {
            title: 'Calcul Numérique et Algèbre — 7ème',
            description: 'Cours complet de mathématiques pour la 7ème année : calcul numérique, fractions, équations du 1er degré et géométrie de base.',
            authorEmail: 'trainer1@eduplus.tn',
            levelName: '7ème Base', packId: 201,
            category: 'Scientifique', subject: 'Mathématiques', type: CourseType.CLASS,
            thumbnailUrl: THUMB.mathChalkboard,
            groupKeys: ['7ème Base:G1:201'],
            modules: [
                {
                    title: 'Les Nombres et Opérations', order: 1,
                    lessons: [
                        {
                            title: 'Cours : Les fractions et opérations', type: LessonType.TEXT, order: 1,
                            content: `📐 Les Fractions — Rappel et Approfondissement\n\nUne fraction est le quotient de deux nombres entiers : a/b (avec b ≠ 0).\n\n🔵 Simplification :\nPour simplifier une fraction, on divise le numérateur et le dénominateur par leur PGCD.\nExemple : 12/18 = (12÷6)/(18÷6) = 2/3\n\n🔵 Addition et soustraction :\nMême dénominateur : a/c + b/c = (a+b)/c\nDénominateurs différents : trouver le PPCM\nExemple : 1/3 + 1/4 = 4/12 + 3/12 = 7/12\n\n🔵 Multiplication :\na/b × c/d = (a×c)/(b×d)\nExemple : 2/3 × 4/5 = 8/15\n\n🔵 Division :\na/b ÷ c/d = a/b × d/c\nExemple : 3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8\n\n✏️ Exercices :\n1. Simplifiez : 24/36, 15/45, 28/42\n2. Calculez : 2/5 + 3/10, 7/8 - 1/4\n3. Calculez : 3/7 × 14/9, 5/6 ÷ 10/3`,
                        },
                        {
                            title: 'Vidéo : Calcul numérique', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.mathEquations,
                        },
                        {
                            title: 'Illustration : Graphiques et fractions', type: LessonType.IMAGE, order: 3,
                            url: IMG.mathGraph,
                        },
                    ],
                },
                {
                    title: 'Équations du 1er Degré', order: 2,
                    lessons: [
                        {
                            title: 'Cours : Résolution d\'équations', type: LessonType.TEXT, order: 1,
                            content: `📐 Équations du Premier Degré à une Inconnue\n\nUne équation du 1er degré est de la forme : ax + b = 0 (avec a ≠ 0)\nSolution : x = -b/a\n\n🔵 Méthode de résolution :\n1. Développer et réduire chaque membre\n2. Regrouper les termes en x d'un côté\n3. Regrouper les constantes de l'autre côté\n4. Diviser par le coefficient de x\n\n📌 Exemple détaillé :\n3x + 5 = 2x - 7\n3x - 2x = -7 - 5\nx = -12\n\nVérification : 3(-12) + 5 = -36 + 5 = -31\n             2(-12) - 7 = -24 - 7 = -31 ✓\n\n📌 Équations avec fractions :\n(2x+1)/3 = (x-2)/4\n4(2x+1) = 3(x-2)   [produit en croix]\n8x + 4 = 3x - 6\n5x = -10\nx = -2\n\n✏️ Exercices :\n1. 5x - 3 = 2x + 9\n2. 4(x-1) = 3(x+2)\n3. (3x+1)/2 = (x-3)/5\n4. 2x/3 - x/4 = 5`,
                        },
                        {
                            title: 'PDF : Série d\'exercices corrigés', type: LessonType.PDF, order: 2,
                            url: PDF.worksheet,
                        },
                        {
                            title: 'Exercices de synthèse', type: LessonType.TEXT, order: 3,
                            content: `✏️ Problèmes d'application\n\n1. Un nombre augmenté de 15 donne le triple de ce nombre diminué de 3. Quel est ce nombre ?\n   Mise en équation : x + 15 = 3(x - 3)\n   Résoudre...\n\n2. Ali a 5 ans de plus que son frère. La somme de leurs âges est 37 ans. Quel est l'âge de chacun ?\n   Mise en équation : x + (x+5) = 37\n   Résoudre...\n\n3. Un rectangle a un périmètre de 48 cm. Sa longueur dépasse sa largeur de 6 cm.\n   Trouver les dimensions du rectangle.`,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Fonctions et Équations — 9ème',
            description: 'Fonctions linéaires et affines, systèmes d\'équations, trigonométrie et géométrie dans l\'espace pour la 9ème année.',
            authorEmail: 'trainer1@eduplus.tn',
            levelName: '9ème Base', packId: 201,
            category: 'Scientifique', subject: 'Mathématiques', type: CourseType.CLASS,
            thumbnailUrl: THUMB.algebra,
            groupKeys: ['9ème Base:G1:201'],
            modules: [
                {
                    title: 'Fonctions Linéaires et Affines', order: 1,
                    lessons: [
                        {
                            title: 'Cours : Fonction affine f(x) = ax + b', type: LessonType.TEXT, order: 1,
                            content: `📐 Fonctions Affines\n\nUne fonction affine est de la forme f(x) = ax + b\n• a est le coefficient directeur (pente)\n• b est l'ordonnée à l'origine\n\n🔵 Cas particuliers :\n• Si b = 0 : f(x) = ax → fonction linéaire\n• Si a = 0 : f(x) = b → fonction constante\n\n🔵 Représentation graphique :\nLa courbe est une droite. Pour la tracer, il suffit de deux points.\nExemple : f(x) = 2x + 1\n  f(0) = 1 → point (0, 1)\n  f(1) = 3 → point (1, 3)\n\n🔵 Coefficient directeur :\na = (y₂ - y₁)/(x₂ - x₁)\nSi a > 0 : fonction croissante\nSi a < 0 : fonction décroissante\nSi a = 0 : fonction constante\n\n✏️ Exercices :\n1. Tracer f(x) = -x + 3\n2. Déterminer a et b si la droite passe par (1, 5) et (3, 11)\n3. Résoudre graphiquement f(x) = g(x) avec f(x) = 2x - 1 et g(x) = -x + 5`,
                        },
                        {
                            title: 'Vidéo : Les fonctions expliquées', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.mathFunctions,
                        },
                    ],
                },
                {
                    title: 'Systèmes d\'Équations', order: 2,
                    lessons: [
                        {
                            title: 'Cours : Résolution de systèmes 2×2', type: LessonType.TEXT, order: 1,
                            content: `📐 Systèmes d'Équations à Deux Inconnues\n\nUn système 2×2 est de la forme :\n{ ax + by = c\n{ dx + ey = f\n\n🔵 Méthode par substitution :\n1. Exprimer une inconnue en fonction de l'autre\n2. Remplacer dans la 2ème équation\n3. Résoudre l'équation obtenue\n\n🔵 Méthode par combinaison :\n1. Multiplier les équations pour éliminer une inconnue\n2. Additionner les équations\n3. Résoudre\n\n📌 Exemple :\n{ 2x + 3y = 12\n{ x - y = 1\n\nPar substitution : x = 1 + y\n2(1+y) + 3y = 12\n2 + 2y + 3y = 12\n5y = 10 → y = 2\nx = 1 + 2 = 3\nSolution : (3, 2)\n\n✏️ Exercices :\n1. { x + y = 7    2. { 3x - 2y = 4\n   { x - y = 3       { x + 3y = 10`,
                        },
                        {
                            title: 'Exercices d\'application', type: LessonType.TEXT, order: 2,
                            content: `✏️ Problèmes :\n\n1. Un cinéma vend des billets adultes à 8 DT et enfants à 5 DT.\n   Pour 120 billets vendus, la recette est 780 DT.\n   Combien de billets adultes et enfants ont été vendus ?\n\n2. Deux robinets remplissent un bassin.\n   Le 1er seul le remplit en 6h, les deux ensemble en 4h.\n   En combien de temps le 2ème le remplit-il seul ?\n\n3. Un nombre à deux chiffres : la somme des chiffres est 11.\n   En inversant les chiffres, on obtient un nombre supérieur de 27.\n   Trouver ce nombre.`,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Analyse Mathématique — Bac',
            description: 'Préparation au Baccalauréat : limites, dérivées, intégrales, suites numériques et études de fonctions complètes.',
            authorEmail: 'trainer1@eduplus.tn',
            levelName: 'Bac', packId: 301,
            category: 'Scientifique', subject: 'Mathématiques', type: CourseType.CLASS,
            thumbnailUrl: THUMB.studyDesk,
            groupKeys: ['Bac:G1:301'],
            modules: [
                {
                    title: 'Limites et Continuité', order: 1,
                    lessons: [
                        {
                            title: 'Cours : Limites de fonctions', type: LessonType.TEXT, order: 1,
                            content: `📐 Limites de Fonctions\n\n🔵 Limite finie en un point :\nlim(x→a) f(x) = L signifie que f(x) se rapproche de L quand x tend vers a.\n\n🔵 Limite infinie :\nlim(x→+∞) f(x) = L → asymptote horizontale y = L\nlim(x→a) f(x) = ±∞ → asymptote verticale x = a\n\n🔵 Formes indéterminées :\n0/0, ∞/∞, ∞-∞, 0×∞\nTechniques : factorisation, conjugué, L'Hôpital\n\n📌 Limites de référence :\n• lim(x→+∞) xⁿ = +∞ (n > 0)\n• lim(x→0) sin(x)/x = 1\n• lim(x→+∞) (1+1/x)ˣ = e\n• lim(x→0) (eˣ-1)/x = 1\n• lim(x→0) ln(1+x)/x = 1\n\n✏️ Exercices :\n1. lim(x→2) (x²-4)/(x-2)\n2. lim(x→+∞) (3x²+1)/(2x²-x)\n3. lim(x→0) sin(3x)/x`,
                        },
                        {
                            title: 'Vidéo : Cours d\'analyse Bac', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.mathAnalysis,
                        },
                    ],
                },
                {
                    title: 'Dérivation et Études de Fonctions', order: 2,
                    lessons: [
                        {
                            title: 'Cours : Dérivées et applications', type: LessonType.TEXT, order: 1,
                            content: `📐 Dérivation\n\n🔵 Définition :\nf'(a) = lim(h→0) [f(a+h) - f(a)]/h\n\n🔵 Dérivées usuelles :\n• (xⁿ)' = nxⁿ⁻¹\n• (eˣ)' = eˣ\n• (ln x)' = 1/x\n• (sin x)' = cos x\n• (cos x)' = -sin x\n\n🔵 Règles de dérivation :\n• (u+v)' = u' + v'\n• (ku)' = ku'\n• (uv)' = u'v + uv'\n• (u/v)' = (u'v - uv')/v²\n• (u∘v)' = v' × u'(v)\n\n🔵 Étude de fonction :\n1. Domaine de définition\n2. Limites aux bornes\n3. Dérivée → signe → variations\n4. Tableau de variation\n5. Courbe\n\n✏️ Étudier f(x) = (x²-1)/(x+2)\nDf = ℝ \\ {-2}\nf'(x) = (x²+4x+1)/(x+2)²`,
                        },
                        {
                            title: 'Série PDF : Études de fonctions complètes', type: LessonType.PDF, order: 2,
                            url: PDF.worksheet,
                        },
                        {
                            title: 'Exercices type Bac', type: LessonType.TEXT, order: 3,
                            content: `✏️ Exercice type Bac\n\nSoit f définie sur ]0, +∞[ par : f(x) = x - 2 + ln(x)\n\n1. Calculer lim(x→0⁺) f(x) et lim(x→+∞) f(x)\n2. Calculer f'(x) et étudier son signe\n3. Dresser le tableau de variation de f\n4. Montrer que f(x) = 0 admet une unique solution α∈]0, 2[\n5. Tracer la courbe (C) de f`,
                        },
                    ],
                },
            ],
        },

        // ════════════════════════════════════════════
        // TRAINER 3 (Mehdi) — PHYSIQUE-CHIMIE
        // ════════════════════════════════════════════
        {
            title: 'Forces et Mouvements — 8ème',
            description: 'Introduction à la mécanique : forces, poids, équilibre et mouvement. Expériences pratiques et exercices corrigés.',
            authorEmail: 'trainer3@eduplus.tn',
            levelName: '8ème Base', packId: 202,
            category: 'Scientifique', subject: 'Physique-Chimie', type: CourseType.CLASS,
            thumbnailUrl: THUMB.physicsLab,
            groupKeys: ['8ème Base:G1:202'],
            modules: [
                {
                    title: 'Les Forces', order: 1,
                    lessons: [
                        {
                            title: 'Cours : Notion de force', type: LessonType.TEXT, order: 1,
                            content: `⚛️ Les Forces\n\nUne force est une action mécanique exercée par un objet sur un autre. Elle peut modifier le mouvement, la forme ou l'état de repos d'un corps.\n\n🔵 Caractéristiques d'une force :\n• Point d'application : lieu où s'exerce la force\n• Direction : droite le long de laquelle s'exerce la force\n• Sens : vers le haut, vers le bas, etc.\n• Intensité : mesurée en Newton (N) avec un dynamomètre\n\n🔵 Types de forces :\n• Force de pesanteur (poids) : P = m × g\n  - m : masse en kg\n  - g : accélération de la pesanteur ≈ 9,8 m/s² (≈ 10 N/kg)\n• Force de contact : frottement, réaction du support\n• Force à distance : gravitation, force magnétique\n\n📌 Exemple :\nUn objet de masse 5 kg :\nP = 5 × 10 = 50 N\n\n✏️ Exercices :\n1. Calculer le poids d'un objet de 3,5 kg\n2. Un objet pèse 80 N. Quelle est sa masse ?\n3. Représenter la force de pesanteur sur un objet posé sur une table`,
                        },
                        {
                            title: 'Vidéo : Les forces en physique', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.physicsForces,
                        },
                        {
                            title: 'Illustration : Diagramme des forces', type: LessonType.IMAGE, order: 3,
                            url: IMG.forces,
                        },
                    ],
                },
                {
                    title: 'Équilibre d\'un solide', order: 2,
                    lessons: [
                        {
                            title: 'Cours : Conditions d\'équilibre', type: LessonType.TEXT, order: 1,
                            content: `⚛️ Équilibre d'un Solide Soumis à Deux Forces\n\nUn solide est en équilibre lorsqu'il est au repos ou en mouvement rectiligne uniforme.\n\n🔵 Condition d'équilibre sous deux forces :\nLes deux forces doivent être :\n• De même direction\n• De sens opposé\n• De même intensité\n• De même droite d'action\n\nMathématiquement : F₁ + F₂ = 0 (somme vectorielle)\n\n📌 Exemple : Objet suspendu à un fil\n• Poids P⃗ : vertical, vers le bas\n• Tension du fil T⃗ : vertical, vers le haut\n• Équilibre : T = P\n\nSi m = 2 kg : P = 20 N donc T = 20 N\n\n✏️ Exercices :\n1. Un objet de 4 kg est suspendu à un fil. Calculer la tension.\n2. Deux forces F₁ = 15 N et F₂ agissent sur un objet en équilibre. Que vaut F₂ ?`,
                        },
                        {
                            title: 'PDF : TP — Mesure de forces', type: LessonType.PDF, order: 2,
                            url: PDF.worksheet,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Électricité et Circuits — 9ème',
            description: 'Circuits électriques, loi d\'Ohm, puissance et énergie électrique. Montages série et parallèle.',
            authorEmail: 'trainer3@eduplus.tn',
            levelName: '9ème Base', packId: 202,
            category: 'Scientifique', subject: 'Physique-Chimie', type: CourseType.CLASS,
            thumbnailUrl: THUMB.electronics,
            groupKeys: ['9ème Base:G1:202'],
            modules: [
                {
                    title: 'Loi d\'Ohm et Résistance', order: 1,
                    lessons: [
                        {
                            title: 'Cours : La loi d\'Ohm', type: LessonType.TEXT, order: 1,
                            content: `⚡ Loi d'Ohm\n\nLa loi d'Ohm exprime la relation entre la tension (U), le courant (I) et la résistance (R) :\n\nU = R × I\n\n🔵 Grandeurs :\n• U : tension en Volts (V) — mesurée avec un voltmètre (en parallèle)\n• I : intensité en Ampères (A) — mesurée avec un ampèremètre (en série)\n• R : résistance en Ohms (Ω)\n\n🔵 Triangle d'Ohm :\n     U\n    / \\\n   R × I\n\nU = R×I    R = U/I    I = U/R\n\n📌 Exemple :\nUne lampe a une résistance de 100 Ω.\nSous une tension de 220 V :\nI = U/R = 220/100 = 2,2 A\n\n🔵 Caractéristique d'un conducteur ohmique :\nLa courbe U = f(I) est une droite passant par l'origine.\nLa pente = R\n\n✏️ Exercices :\n1. R = 50 Ω, I = 0,4 A → U = ?\n2. U = 12 V, R = 60 Ω → I = ?\n3. U = 9 V, I = 0,3 A → R = ?`,
                        },
                        {
                            title: 'Vidéo : Expérience loi d\'Ohm', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.physicsElectric,
                        },
                        {
                            title: 'Schéma : Circuits électriques', type: LessonType.IMAGE, order: 3,
                            url: IMG.circuitBoard,
                        },
                    ],
                },
                {
                    title: 'Montages Série et Parallèle', order: 2,
                    lessons: [
                        {
                            title: 'Cours : Association de résistances', type: LessonType.TEXT, order: 1,
                            content: `⚡ Association de Résistances\n\n🔵 Montage en série :\nLes composants sont traversés par le même courant.\n• La tension totale = somme des tensions : U = U₁ + U₂ + ...\n• La résistance équivalente = somme : Req = R₁ + R₂ + ...\n• L'intensité est la même partout : I = I₁ = I₂\n\n🔵 Montage en parallèle (dérivation) :\nLes composants ont la même tension à leurs bornes.\n• La tension est la même : U = U₁ = U₂\n• Le courant total = somme : I = I₁ + I₂ + ...\n• 1/Req = 1/R₁ + 1/R₂ + ...\n\n📌 Exemple série : R₁ = 100 Ω, R₂ = 200 Ω\nReq = 300 Ω\n\n📌 Exemple parallèle : R₁ = 100 Ω, R₂ = 200 Ω\n1/Req = 1/100 + 1/200 = 3/200\nReq = 200/3 ≈ 66,7 Ω\n\n✏️ Exercices :\n1. Trois résistances en série : 10 Ω, 20 Ω, 30 Ω → Req = ?\n2. Deux résistances en parallèle : 60 Ω et 40 Ω → Req = ?`,
                        },
                        {
                            title: 'Exercices de synthèse', type: LessonType.TEXT, order: 2,
                            content: `✏️ Exercices de Synthèse — Circuits Électriques\n\n1. Un circuit série comprend une pile de 12 V et deux résistances R₁ = 40 Ω et R₂ = 80 Ω.\n   a. Calculer Req\n   b. Calculer I\n   c. Calculer U₁ et U₂\n\n2. Deux lampes (R₁ = 100 Ω, R₂ = 200 Ω) sont branchées en parallèle sous 220 V.\n   a. Calculer I₁ et I₂\n   b. Calculer I total\n   c. Calculer Req\n   d. Quelle lampe brille le plus ? Pourquoi ?`,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Mécanique du Point — Bac',
            description: 'Mécanique newtonienne pour le Bac : lois de Newton, travail, énergie cinétique et potentielle, chute libre.',
            authorEmail: 'trainer3@eduplus.tn',
            levelName: 'Bac', packId: 302,
            category: 'Scientifique', subject: 'Physique-Chimie', type: CourseType.CLASS,
            thumbnailUrl: THUMB.science,
            groupKeys: ['Bac:G1:302'],
            modules: [
                {
                    title: 'Les Lois de Newton', order: 1,
                    lessons: [
                        {
                            title: 'Cours : Les trois lois de Newton', type: LessonType.TEXT, order: 1,
                            content: `⚛️ Les Lois de Newton\n\n🔵 1ère loi — Principe d'inertie :\nSi la somme des forces est nulle (ΣF⃗ = 0⃗), le corps est soit au repos, soit en mouvement rectiligne uniforme.\n\n🔵 2ème loi — Principe fondamental de la dynamique :\nΣF⃗ = m × a⃗\n• F : force en Newton (N)\n• m : masse en kilogramme (kg)\n• a : accélération en m/s²\n\n🔵 3ème loi — Principe des actions réciproques :\nSi A exerce une force F(A/B) sur B, alors B exerce sur A une force F(B/A) telle que :\nF(A/B) = -F(B/A) (même intensité, sens opposé)\n\n📌 Applications :\n• Chute libre : a = g, v = gt, x = ½gt²\n• Plan incliné : a = g×sin(α) - μ×g×cos(α)\n• Mouvement circulaire : a = v²/R\n\n✏️ Exercice :\nUn objet de 2 kg est lancé verticalement vers le haut avec v₀ = 20 m/s.\n1. Calculer la hauteur maximale atteinte\n2. Calculer la durée de la montée\n3. Calculer la vitesse au retour au sol`,
                        },
                        {
                            title: 'Vidéo : La mécanique de Newton', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.physicsForces,
                        },
                    ],
                },
                {
                    title: 'Énergie et Travail', order: 2,
                    lessons: [
                        {
                            title: 'Cours : Travail et énergie cinétique', type: LessonType.TEXT, order: 1,
                            content: `⚛️ Travail d'une Force et Énergie\n\n🔵 Travail d'une force constante :\nW(F⃗) = F × d × cos(α)\n• F : intensité en N\n• d : distance en m\n• α : angle entre F⃗ et le déplacement\n• W en Joules (J)\n\n🔵 Énergie cinétique :\nEc = ½mv²\n\n🔵 Théorème de l'énergie cinétique :\nΔEc = ΣW(forces)\nEc(B) - Ec(A) = W(F₁) + W(F₂) + ...\n\n🔵 Énergie potentielle de pesanteur :\nEp = mgh (h : altitude par rapport à la référence)\n\n🔵 Énergie mécanique :\nEm = Ec + Ep\nConservation : si pas de frottement, Em = constante\n\n📌 Exemple — Chute libre :\nObjet de 1 kg lâché de 20 m :\n• Au départ : Ec = 0, Ep = 1×10×20 = 200 J\n• Au sol : Ep = 0, Ec = 200 J → v = √(2×200/1) = 20 m/s\n\n✏️ Exercices :\n1. Calculer W(P⃗) pour un objet de 5 kg glissant sur un plan incliné de 3 m (α=30°)\n2. Un objet de 0,5 kg a une vitesse de 10 m/s. Calculer son Ec.`,
                        },
                        {
                            title: 'PDF : Annales Bac Physique', type: LessonType.PDF, order: 2,
                            url: PDF.worksheet,
                        },
                    ],
                },
            ],
        },

        // ════════════════════════════════════════════
        // TRAINER 2 (Sarah) — ENGLISH + FRANÇAIS
        // ════════════════════════════════════════════
        {
            title: 'English Fundamentals — Level B1',
            description: 'Intermediate English: grammar, reading comprehension, vocabulary building, and conversation skills for B1 learners.',
            authorEmail: 'trainer2@eduplus.tn',
            levelName: 'Anglais B1', packId: 400,
            category: 'Language', language: 'Anglais', languageLevel: LanguageLevel.B1,
            type: CourseType.LANGUAGE,
            thumbnailUrl: THUMB.englishBooks,
            groupKeys: ['Anglais B1:G1:400'],
            modules: [
                {
                    title: 'Grammar Essentials', order: 1,
                    lessons: [
                        {
                            title: 'Lesson: Present Perfect vs Past Simple', type: LessonType.TEXT, order: 1,
                            content: `📖 Present Perfect vs Past Simple\n\n🔵 Past Simple — for completed actions at a specific time in the past:\n• I visited Paris last summer.\n• She graduated in 2020.\n• They moved to Tunis three years ago.\n\nSignal words: yesterday, last week, in 2020, ago, when I was young\n\n🔵 Present Perfect — for actions connected to the present:\n• I have visited Paris three times. (experience — no specific time)\n• She has just graduated. (recent action)\n• They have lived in Tunis since 2020. (started in past, continues now)\n\nFormation: have/has + past participle\nSignal words: ever, never, already, yet, just, since, for\n\n📌 Key Differences:\n| Past Simple | Present Perfect |\n|-------------|----------------|\n| Specific time | No specific time |\n| Completed | Connected to now |\n| "I ate lunch" | "I have eaten lunch" |\n\n✏️ Exercises:\n1. I _____ (see) that movie yesterday. / I _____ (see) that movie before.\n2. She _____ (live) in London for 5 years. / She _____ (live) in London from 2010 to 2015.\n3. They _____ (already/finish) their homework. / They _____ (finish) it at 3 PM.`,
                        },
                        {
                            title: 'Video: English Grammar B1', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.englishB1,
                        },
                        {
                            title: 'Practice: Grammar exercises', type: LessonType.TEXT, order: 3,
                            content: `✏️ Grammar Practice — Tenses\n\n🔵 Exercise 1: Fill in the correct tense\n1. I _____ (never/try) sushi before. Would you like to go to a Japanese restaurant?\n2. When _____ you _____ (start) learning English?\n3. She _____ (already/read) that book twice.\n4. We _____ (go) to the beach last weekend.\n5. How long _____ he _____ (work) at that company?\n\n🔵 Exercise 2: Correct the mistakes\n1. "I have visited London last year." → _____\n2. "She didn't saw the movie yet." → _____\n3. "They have went home." → _____\n\n🔵 Exercise 3: Write sentences about yourself\n1. Something you did yesterday: _____\n2. Something you have never done: _____\n3. How long you have studied English: _____`,
                        },
                    ],
                },
                {
                    title: 'Reading & Vocabulary', order: 2,
                    lessons: [
                        {
                            title: 'Reading: A Day in London', type: LessonType.TEXT, order: 1,
                            content: `📖 Reading Comprehension: A Day in London\n\nLast summer, Sarah and her family visited London for the first time. They had been planning the trip for months, and they were very excited.\n\nOn their first morning, they took the Underground to Westminster. Sarah was amazed by Big Ben and the Houses of Parliament. "I've seen them in photos so many times, but they're even more impressive in person!" she exclaimed.\n\nAfter that, they walked along the Thames to the Tower of London. The guide told them fascinating stories about the kings and queens who had lived there. Sarah's brother was particularly interested in the Crown Jewels.\n\nFor lunch, they had fish and chips at a traditional pub near Covent Garden. In the afternoon, they visited the British Museum, where they spent hours looking at ancient Egyptian artifacts and Greek sculptures.\n\n"This has been the best day ever," Sarah told her parents as they rode the London Eye at sunset, watching the city lights begin to sparkle below them.\n\n📝 Comprehension Questions:\n1. When did Sarah visit London?\n2. What was the first landmark they saw?\n3. What did Sarah's brother like most at the Tower of London?\n4. Where did they have lunch?\n5. How did the day end?\n\n📝 Vocabulary:\n• amazed = very surprised\n• impressive = causing admiration\n• fascinating = extremely interesting\n• artifacts = objects of historical interest\n• sparkle = shine with flashes of light`,
                        },
                        {
                            title: 'Image: Vocabulary mind map', type: LessonType.IMAGE, order: 2,
                            url: IMG.englishClass,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Advanced English — Level B2',
            description: 'Upper-intermediate English: advanced grammar, essay writing, idiomatic expressions, and academic English skills.',
            authorEmail: 'trainer2@eduplus.tn',
            levelName: 'Anglais B2', packId: 400,
            category: 'Language', language: 'Anglais', languageLevel: LanguageLevel.B2,
            type: CourseType.LANGUAGE,
            thumbnailUrl: THUMB.library,
            groupKeys: ['Anglais B2:G1:400'],
            modules: [
                {
                    title: 'Advanced Grammar', order: 1,
                    lessons: [
                        {
                            title: 'Lesson: Conditional Sentences (All Types)', type: LessonType.TEXT, order: 1,
                            content: `📖 Conditional Sentences — Complete Guide\n\n🔵 Zero Conditional — General truths:\nIf + present simple, present simple\n"If you heat water to 100°C, it boils."\n\n🔵 First Conditional — Real/possible future:\nIf + present simple, will + infinitive\n"If it rains tomorrow, I will stay home."\n\n🔵 Second Conditional — Unreal present/future:\nIf + past simple, would + infinitive\n"If I were rich, I would travel the world."\nNote: We use "were" for all subjects (If I were, If he were...)\n\n🔵 Third Conditional — Unreal past:\nIf + past perfect, would have + past participle\n"If I had studied harder, I would have passed the exam."\n\n🔵 Mixed Conditionals:\n• Past cause → present result: If + past perfect, would + infinitive\n  "If I had accepted that job, I would be living in London now."\n• Present cause → past result: If + past simple, would have + past participle\n  "If I were braver, I would have spoken up."\n\n✏️ Exercises:\n1. If I _____ (know) the answer, I _____ (tell) you. (2nd)\n2. If she _____ (study) more, she _____ (pass) the test. (3rd)\n3. If he _____ (be) more careful, the accident _____ (not happen). (3rd)\n4. Complete with your own ideas: If I could live anywhere, I would...`,
                        },
                        {
                            title: 'Video: Advanced English', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.englishB2,
                        },
                    ],
                },
                {
                    title: 'Writing Skills', order: 2,
                    lessons: [
                        {
                            title: 'Lesson: Essay Writing Structure', type: LessonType.TEXT, order: 1,
                            content: `📖 Essay Writing — Structure and Techniques\n\n🔵 Introduction (1 paragraph):\n• Hook: Start with a question, quote, or surprising fact\n• Background: Provide context on the topic\n• Thesis statement: Your main argument in one sentence\n\n🔵 Body Paragraphs (2-3 paragraphs):\nEach paragraph follows the PEEL structure:\n• Point: Topic sentence stating the main idea\n• Evidence: Facts, examples, statistics\n• Explain: Analyze the evidence\n• Link: Connect back to the thesis\n\n🔵 Conclusion (1 paragraph):\n• Restate the thesis (in different words)\n• Summarize key points\n• End with a thought-provoking statement\n\n📌 Useful Linking Words:\n• Addition: Furthermore, Moreover, In addition\n• Contrast: However, Nevertheless, On the other hand\n• Cause/Effect: Therefore, Consequently, As a result\n• Example: For instance, Such as, To illustrate\n\n✏️ Writing Task:\nWrite a 250-word essay on: "Should social media be regulated?"\nUse the PEEL structure for each body paragraph.`,
                        },
                        {
                            title: 'PDF: Essay writing guide', type: LessonType.PDF, order: 2,
                            url: PDF.grammar,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Français Élémentaire — Niveau A2',
            description: 'Cours de français pour débutants avancés : conjugaison, vocabulaire quotidien, compréhension de textes simples.',
            authorEmail: 'trainer2@eduplus.tn',
            levelName: 'Français A2', packId: 401,
            category: 'Language', language: 'Français', languageLevel: LanguageLevel.A2,
            type: CourseType.LANGUAGE,
            thumbnailUrl: THUMB.frenchCafe,
            groupKeys: ['Français A2:G1:401'],
            modules: [
                {
                    title: 'Conjugaison de Base', order: 1,
                    lessons: [
                        {
                            title: 'Leçon : Le présent et le passé composé', type: LessonType.TEXT, order: 1,
                            content: `📖 Le Présent et le Passé Composé\n\n🔵 Le présent de l'indicatif :\nUtilisé pour les actions actuelles, les habitudes et les vérités générales.\n\nVerbes du 1er groupe (-er) :\nParler : je parle, tu parles, il/elle parle, nous parlons, vous parlez, ils/elles parlent\n\nVerbes importants irréguliers :\n• Être : je suis, tu es, il est, nous sommes, vous êtes, ils sont\n• Avoir : j'ai, tu as, il a, nous avons, vous avez, ils ont\n• Aller : je vais, tu vas, il va, nous allons, vous allez, ils vont\n• Faire : je fais, tu fais, il fait, nous faisons, vous faites, ils font\n\n🔵 Le passé composé :\nFormation : auxiliaire (avoir/être) au présent + participe passé\n\nAvec AVOIR : J'ai mangé, tu as parlé, il a fini\nAvec ÊTRE (verbes de mouvement + pronominaux) :\nJe suis allé(e), tu es venu(e), elle est partie\n\n📌 Les 14 verbes qui se conjuguent avec ÊTRE :\nAller, Venir, Monter, Descendre, Entrer, Sortir, Naître, Mourir, Arriver, Partir, Rester, Tomber, Retourner, Passer\n\n✏️ Exercices :\n1. Conjuguez au présent : manger, finir, prendre\n2. Mettez au passé composé : "Je (aller) au cinéma." "Elle (manger) une pizza."`,
                        },
                        {
                            title: 'Vidéo : Apprendre la conjugaison', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.frenchA2,
                        },
                        {
                            title: 'Exercices interactifs', type: LessonType.TEXT, order: 3,
                            content: `✏️ Exercices de Conjugaison\n\n🔵 Exercice 1 : Complétez au présent\n1. Nous _____ (habiter) à Tunis.\n2. Tu _____ (parler) français ?\n3. Elles _____ (aller) au marché.\n4. Je _____ (faire) mes devoirs.\n5. Vous _____ (être) étudiants ?\n\n🔵 Exercice 2 : Mettez au passé composé\n1. Je (visiter) le musée. → _____\n2. Elle (partir) à 8 heures. → _____\n3. Nous (manger) au restaurant. → _____\n4. Ils (arriver) en retard. → _____\n5. Tu (voir) ce film ? → _____\n\n🔵 Exercice 3 : Racontez votre journée d'hier\nUtilisez le passé composé (minimum 5 phrases)\nExemple : "Hier, je me suis réveillé(e) à 7 heures. J'ai pris le petit-déjeuner..."`,
                        },
                    ],
                },
                {
                    title: 'Vocabulaire Quotidien', order: 2,
                    lessons: [
                        {
                            title: 'Leçon : Se présenter et décrire', type: LessonType.TEXT, order: 1,
                            content: `📖 Se Présenter en Français\n\n🔵 Les formules de base :\n• Je m'appelle... / Mon nom est...\n• J'ai ... ans.\n• J'habite à... / Je vis à...\n• Je suis étudiant(e) / professeur / ingénieur...\n• Je parle arabe, français et un peu anglais.\n\n🔵 Décrire une personne :\n• Physique : grand(e), petit(e), mince, brun(e), blond(e)\n• Caractère : gentil(le), intelligent(e), drôle, sérieux/sérieuse\n• Vêtements : il/elle porte un jean, une chemise, des baskets\n\n📌 Dialogue modèle :\n— Bonjour ! Comment vous appelez-vous ?\n— Je m'appelle Mariem. Et vous ?\n— Moi, c'est Pierre. Enchanté ! Vous êtes d'où ?\n— Je suis tunisienne, de Mahdia. Et vous ?\n— Je suis français, de Lyon. Vous êtes étudiante ?\n— Oui, j'étudie l'informatique à l'université.\n\n✏️ Exercice : Présentez-vous en 5 phrases.`,
                        },
                        {
                            title: 'Image : Vocabulaire illustré', type: LessonType.IMAGE, order: 2,
                            url: IMG.frenchClass,
                        },
                    ],
                },
            ],
        },
        {
            title: 'Français Avancé — Niveau C1',
            description: 'Maîtrise du français : argumentation, analyse littéraire, expression orale avancée et rédaction académique.',
            authorEmail: 'trainer2@eduplus.tn',
            levelName: 'Français C1', packId: 401,
            category: 'Language', language: 'Français', languageLevel: LanguageLevel.C1,
            type: CourseType.LANGUAGE,
            thumbnailUrl: THUMB.classroom,
            groupKeys: ['Français C1:G1:401'],
            modules: [
                {
                    title: 'Expression Écrite Avancée', order: 1,
                    lessons: [
                        {
                            title: 'Leçon : L\'argumentation structurée', type: LessonType.TEXT, order: 1,
                            content: `📖 L'Argumentation Structurée — Niveau C1\n\n🔵 La dissertation argumentative :\nStructure classique en 3 parties :\n\n1. Introduction :\n   • Amorce (contexte, citation, fait d'actualité)\n   • Problématique (reformulation du sujet sous forme de question)\n   • Annonce du plan\n\n2. Développement :\n   • Thèse (2 arguments + exemples)\n   • Antithèse (2 arguments + exemples)\n   • Synthèse (dépassement, nuance)\n\n3. Conclusion :\n   • Bilan\n   • Ouverture\n\n📌 Connecteurs logiques avancés :\n• Concession : Quoique, bien que (+subj.), en dépit de\n• Opposition : Néanmoins, toutefois, en revanche\n• Conséquence : De ce fait, c'est pourquoi, d'où\n• Condition : À condition que (+subj.), pourvu que\n• But : Afin que (+subj.), de sorte que\n\n📌 Exemple d'amorce :\n"Dans une société où le numérique s'impose comme vecteur principal de communication, la question de la préservation des langues traditionnelles se pose avec une acuité nouvelle."\n\n✏️ Sujet : "La mondialisation menace-t-elle la diversité culturelle ?"\nRédigez une introduction complète avec amorce, problématique et plan.`,
                        },
                        {
                            title: 'Vidéo : Techniques d\'argumentation', type: LessonType.VIDEO, order: 2,
                            url: VIDEO.frenchC1,
                        },
                    ],
                },
                {
                    title: 'Analyse Littéraire', order: 2,
                    lessons: [
                        {
                            title: 'Leçon : Figures de style et analyse', type: LessonType.TEXT, order: 1,
                            content: `📖 Les Figures de Style — Analyse Littéraire\n\n🔵 Figures de comparaison :\n• Comparaison : "Fort comme un lion" (comparant + outil + comparé)\n• Métaphore : "C'est un lion" (comparaison sans outil)\n• Personnification : "Le vent hurle" (attribut humain à un non-humain)\n• Allégorie : représentation concrète d'une idée abstraite\n\n🔵 Figures d'amplification :\n• Hyperbole : "Je meurs de faim" (exagération)\n• Gradation : "Je le vis, je rougis, je pâlis à sa vue" (Racine)\n• Anaphore : répétition en début de phrase\n\n🔵 Figures d'atténuation :\n• Euphémisme : "Il nous a quittés" (pour "il est mort")\n• Litote : "Ce n'est pas mal" (pour "c'est bien")\n\n🔵 Figures d'opposition :\n• Antithèse : "Je vis, je meurs" (Louise Labé)\n• Oxymore : "Cette obscure clarté" (Corneille)\n• Paradoxe : affirmation contradictoire en apparence\n\n✏️ Exercice :\nIdentifiez les figures de style :\n1. "Paris est un désert peuplé."\n2. "Le temps est un grand maître."\n3. "Je suis mort de fatigue."\n4. "La nature est un temple où de vivants piliers..." (Baudelaire)`,
                        },
                        {
                            title: 'PDF : Textes littéraires annotés', type: LessonType.PDF, order: 2,
                            url: PDF.grammar,
                        },
                        {
                            title: 'Exercice : Commentaire composé', type: LessonType.TEXT, order: 3,
                            content: `✏️ Exercice — Commentaire Composé\n\nTexte : Victor Hugo, "Demain dès l'aube" (extrait)\n\n"Demain, dès l'aube, à l'heure où blanchit la campagne,\nJe partirai. Vois-tu, je sais que tu m'attends.\nJ'irai par la forêt, j'irai par la montagne.\nJe ne puis demeurer loin de toi plus longtemps."\n\n📌 Consignes d'analyse :\n1. Relevez les éléments temporels et spatiaux\n2. Identifiez les figures de style\n3. Analysez le rythme et la versification\n4. Quelle est la tonalité du poème ?\n5. Rédigez un paragraphe d'analyse sur le thème du voyage intérieur dans ce texte\n\n📌 Outils d'analyse :\n• Type de vers : alexandrin (12 syllabes)\n• Rimes : ABAB (croisées)\n• Champ lexical du voyage : "partirai", "j'irai", "forêt", "montagne"\n• Anaphore : "J'irai... j'irai..." → détermination\n• Ton élégiaque : tristesse contenue, amour au-delà de la mort`,
                        },
                    ],
                },
            ],
        },
    ];

    const courseMap = new Map<string, any>();
    for (const cd of courseDefs) {
        const author = userMap.get(cd.authorEmail);
        if (!author) { console.warn(`Author not found: ${cd.authorEmail}`); continue; }
        const level = levelMap.get(cd.levelName);
        if (!level) { console.warn(`Level not found: ${cd.levelName}`); continue; }

        const existingCourse = await prisma.course.findFirst({ where: { title: cd.title, authorId: author.id } });
        if (existingCourse) {
            courseMap.set(cd.title, existingCourse);
            continue;
        }

        const groupConnections = cd.groupKeys
            .map(k => groupMap.get(k))
            .filter(Boolean)
            .map((g: any) => ({ id: g.id }));

        const course = await prisma.course.create({
            data: {
                title: cd.title,
                description: cd.description,
                published: true,
                authorId: author.id,
                levelId: level.id,
                packId: cd.packId,
                category: cd.category,
                subject: cd.subject || null,
                language: cd.language || null,
                languageLevel: cd.languageLevel || null,
                type: cd.type,
                thumbnailUrl: cd.thumbnailUrl,
                groups: groupConnections.length > 0 ? { connect: groupConnections } : undefined,
                modules: {
                    create: cd.modules.map(mod => ({
                        title: mod.title,
                        order: mod.order,
                        lessons: {
                            create: mod.lessons.map(les => ({
                                title: les.title,
                                type: les.type,
                                content: les.type === LessonType.TEXT ? les.content || null : null,
                                url: les.type !== LessonType.TEXT ? (les.url || null) : null,
                                order: les.order,
                            })),
                        },
                    })),
                },
            },
            include: { modules: { include: { lessons: true } } },
        });
        courseMap.set(cd.title, course);
    }
    console.log(`✅ Seeded ${courseDefs.length} courses with rich content`);

    // ═══════════════════════════════════════════════
    // 8. ENROLLMENTS
    // ═══════════════════════════════════════════════
    console.log('📋 Seeding enrollments...');

    const enrollmentPairs: [string, string][] = [
        // Math 7ème students
        ['yassine@eduplus.tn', 'Calcul Numérique et Algèbre — 7ème'],
        ['ali@eduplus.tn', 'Calcul Numérique et Algèbre — 7ème'],
        ['amine@eduplus.tn', 'Calcul Numérique et Algèbre — 7ème'],  // individual
        // Math 9ème
        ['adam@eduplus.tn', 'Fonctions et Équations — 9ème'],
        ['sami@eduplus.tn', 'Fonctions et Équations — 9ème'],
        // Math Bac
        ['lina@eduplus.tn', 'Analyse Mathématique — Bac'],
        ['khalil@eduplus.tn', 'Analyse Mathématique — Bac'],
        ['yasmine@eduplus.tn', 'Analyse Mathématique — Bac'],
        // Arabic 3ème Primaire
        ['ayoub@eduplus.tn', 'القراءة والفهم — الثالثة ابتدائي'],
        // Arabic 7ème
        ['yassine@eduplus.tn', 'قواعد النحو — السابعة أساسي'],
        ['salma@eduplus.tn', 'قواعد النحو — السابعة أساسي'],
        // Arabic 8ème
        ['nour@eduplus.tn', 'التعبير الكتابي — الثامنة أساسي'],
        // Physics 8ème
        ['nour@eduplus.tn', 'Forces et Mouvements — 8ème'],
        ['omar@eduplus.tn', 'Forces et Mouvements — 8ème'],  // individual
        // Physics 9ème
        ['adam@eduplus.tn', 'Électricité et Circuits — 9ème'],
        ['rim@eduplus.tn', 'Électricité et Circuits — 9ème'],
        // Physics Bac
        ['lina@eduplus.tn', 'Mécanique du Point — Bac'],
        ['mehdi.student@eduplus.tn', 'Mécanique du Point — Bac'],  // individual
        // English B1
        ['mariem@eduplus.tn', 'English Fundamentals — Level B1'],
        ['sami@eduplus.tn', 'English Fundamentals — Level B1'],
        // English B2
        ['wael@eduplus.tn', 'Advanced English — Level B2'],  // individual
        // French A2
        ['mariem@eduplus.tn', 'Français Élémentaire — Niveau A2'],
        // French C1
        ['amira@eduplus.tn', 'Français Avancé — Niveau C1'],
        ['yasmine@eduplus.tn', 'Français Avancé — Niveau C1'],
    ];

    let enrollCount = 0;
    for (const [email, courseTitle] of enrollmentPairs) {
        const student = userMap.get(email);
        const course = courseMap.get(courseTitle);
        if (!student || !course) continue;
        const existing = await prisma.enrollment.findFirst({ where: { userId: student.id, courseId: course.id } });
        if (!existing) {
            await prisma.enrollment.create({
                data: { userId: student.id, courseId: course.id, enrolledAt: daysAgo(Math.floor(Math.random() * 25) + 5) },
            });
            enrollCount++;
        }
    }
    console.log(`✅ Seeded ${enrollCount} enrollments`);

    // ═══════════════════════════════════════════════
    // 9. QUIZZES WITH QUESTIONS
    // ═══════════════════════════════════════════════
    console.log('📝 Seeding quizzes...');

    interface QuizDef {
        title: string;
        description: string;
        authorEmail: string;
        courseTitle: string;
        groupKey: string;
        duration: number;
        questions: { questionText: string; options: string[]; correctOption: number }[];
    }

    const quizDefs: QuizDef[] = [
        {
            title: 'Quiz Fractions — 7ème', description: 'Évaluation sur les fractions et opérations',
            authorEmail: 'trainer1@eduplus.tn', courseTitle: 'Calcul Numérique et Algèbre — 7ème',
            groupKey: '7ème Base:G1:201', duration: 20,
            questions: [
                { questionText: 'Simplifiez 24/36 :', options: ['2/3', '4/6', '3/4', '6/9'], correctOption: 0 },
                { questionText: 'Calculez 1/3 + 1/4 :', options: ['2/7', '7/12', '1/7', '4/12'], correctOption: 1 },
                { questionText: 'Calculez 2/5 × 3/4 :', options: ['6/20', '3/10', '5/9', '6/9'], correctOption: 1 },
                { questionText: 'Résolvez : 5x - 3 = 12', options: ['x = 2', 'x = 3', 'x = 15', 'x = 9/5'], correctOption: 1 },
            ],
        },
        {
            title: 'Quiz Fonctions — 9ème', description: 'Évaluation sur les fonctions affines',
            authorEmail: 'trainer1@eduplus.tn', courseTitle: 'Fonctions et Équations — 9ème',
            groupKey: '9ème Base:G1:201', duration: 25,
            questions: [
                { questionText: 'f(x) = 3x - 2, f(0) = ?', options: ['-2', '3', '0', '1'], correctOption: 0 },
                { questionText: 'Le coefficient directeur de f(x) = -2x + 5 est :', options: ['5', '-2', '2', '-5'], correctOption: 1 },
                { questionText: 'Si f(x) = ax + b passe par (1,3) et (2,5), alors a = ?', options: ['1', '2', '3', '-2'], correctOption: 1 },
            ],
        },
        {
            title: 'Quiz Analyse — Bac', description: 'Préparation Bac : limites et dérivées',
            authorEmail: 'trainer1@eduplus.tn', courseTitle: 'Analyse Mathématique — Bac',
            groupKey: 'Bac:G1:301', duration: 30,
            questions: [
                { questionText: 'lim(x→+∞) (3x²+1)/(2x²-x) = ?', options: ['3/2', '3', '0', '+∞'], correctOption: 0 },
                { questionText: 'La dérivée de x³ est :', options: ['x²', '3x²', '3x', '3x³'], correctOption: 1 },
                { questionText: '(eˣ)\' = ?', options: ['xeˣ', 'eˣ', 'e', '1/eˣ'], correctOption: 1 },
                { questionText: 'Si f\'(x) > 0 sur ]a,b[, alors f est :', options: ['Décroissante', 'Croissante', 'Constante', 'Nulle'], correctOption: 1 },
            ],
        },
        {
            title: 'اختبار القراءة — الثالثة ابتدائي', description: 'اختبار في القراءة والفهم للسنة الثالثة',
            authorEmail: 'trainer4@eduplus.tn', courseTitle: 'القراءة والفهم — الثالثة ابتدائي',
            groupKey: '3ème Primaire:G1:100', duration: 15,
            questions: [
                { questionText: 'متى استيقظ أحمد في القصّة؟', options: ['متأخّراً', 'باكراً', 'ظهراً', 'مساءً'], correctOption: 1 },
                { questionText: 'مع مَن ذهب أحمد إلى المدرسة؟', options: ['أمّه', 'أبوه', 'صديقه سامي', 'وحده'], correctOption: 2 },
                { questionText: 'ما معنى كلمة "مشرقة"؟', options: ['مظلمة', 'ساطعة', 'باردة', 'كبيرة'], correctOption: 1 },
            ],
        },
        {
            title: 'اختبار النحو — السابعة', description: 'اختبار في المبتدأ والخبر والفعل',
            authorEmail: 'trainer4@eduplus.tn', courseTitle: 'قواعد النحو — السابعة أساسي',
            groupKey: '7ème Base:G1:200', duration: 20,
            questions: [
                { questionText: 'في جملة "العلمُ نورٌ"، ما إعراب "العلم"؟', options: ['خبر', 'فاعل', 'مبتدأ', 'مفعول به'], correctOption: 2 },
                { questionText: 'الفعل "يكتبُ" هو فعل:', options: ['ماضي', 'مضارع', 'أمر', 'لازم'], correctOption: 1 },
                { questionText: 'أيّ الجمل التالية اسمية؟', options: ['ذهب أحمد', 'الجوّ جميل', 'اكتب الدرس', 'لعب الأطفال'], correctOption: 1 },
            ],
        },
        {
            title: 'Quiz — Forces et Mouvements', description: 'Évaluation sur les forces et l\'équilibre',
            authorEmail: 'trainer3@eduplus.tn', courseTitle: 'Forces et Mouvements — 8ème',
            groupKey: '8ème Base:G1:202', duration: 20,
            questions: [
                { questionText: 'L\'unité de mesure de la force est :', options: ['kg', 'Newton (N)', 'Watt', 'Joule'], correctOption: 1 },
                { questionText: 'P = m × g. Si m = 3 kg, P = ?', options: ['3 N', '30 N', '10 N', '0,3 N'], correctOption: 1 },
                { questionText: 'Pour qu\'un objet soit en équilibre sous 2 forces, elles doivent être :', options: ['De même sens', 'De sens opposé et même intensité', 'Perpendiculaires', 'Nulles'], correctOption: 1 },
                { questionText: 'On mesure une force avec :', options: ['Un thermomètre', 'Un dynamomètre', 'Un voltmètre', 'Une balance'], correctOption: 1 },
            ],
        },
        {
            title: 'Quiz — Électricité 9ème', description: 'Loi d\'Ohm et circuits',
            authorEmail: 'trainer3@eduplus.tn', courseTitle: 'Électricité et Circuits — 9ème',
            groupKey: '9ème Base:G1:202', duration: 20,
            questions: [
                { questionText: 'Loi d\'Ohm : U = ?', options: ['R + I', 'R × I', 'R / I', 'I / R'], correctOption: 1 },
                { questionText: 'R = 50 Ω, I = 0,4 A. U = ?', options: ['12,5 V', '20 V', '50,4 V', '200 V'], correctOption: 1 },
                { questionText: 'En montage série, l\'intensité est :', options: ['Différente partout', 'La même partout', 'Nulle', 'Doublée'], correctOption: 1 },
            ],
        },
        {
            title: 'English B1 Grammar Quiz', description: 'Test on Present Perfect and Past Simple',
            authorEmail: 'trainer2@eduplus.tn', courseTitle: 'English Fundamentals — Level B1',
            groupKey: 'Anglais B1:G1:400', duration: 15,
            questions: [
                { questionText: '"I _____ to London three times." Choose the correct form:', options: ['went', 'have been', 'was going', 'had been'], correctOption: 1 },
                { questionText: '"She _____ her keys yesterday."', options: ['has lost', 'lost', 'have lost', 'is losing'], correctOption: 1 },
                { questionText: '"They _____ married since 2015."', options: ['are', 'were', 'have been', 'had been'], correctOption: 2 },
                { questionText: 'Which sentence is correct?', options: ['I have seen him yesterday', 'I saw him yesterday', 'I see him yesterday', 'I was see him yesterday'], correctOption: 1 },
            ],
        },
        {
            title: 'Quiz Français A2 — Conjugaison', description: 'Test sur le présent et le passé composé',
            authorEmail: 'trainer2@eduplus.tn', courseTitle: 'Français Élémentaire — Niveau A2',
            groupKey: 'Français A2:G1:401', duration: 15,
            questions: [
                { questionText: 'Conjuguez "aller" : "Nous ___"', options: ['allent', 'allons', 'allez', 'va'], correctOption: 1 },
                { questionText: '"Elle ___ au cinéma hier." (aller, passé composé)', options: ['a allé', 'est allée', 'est allé', 'a été'], correctOption: 1 },
                { questionText: 'Le passé composé de "manger" (je) :', options: ['j\'ai mangé', 'je suis mangé', 'j\'avais mangé', 'je mange'], correctOption: 0 },
            ],
        },
    ];

    const quizMap = new Map<string, any>();
    for (const qd of quizDefs) {
        const author = userMap.get(qd.authorEmail);
        const course = courseMap.get(qd.courseTitle);
        const group = groupMap.get(qd.groupKey);
        if (!author || !course) continue;

        const existing = await prisma.quiz.findFirst({ where: { title: qd.title, authorId: author.id } });
        if (existing) {
            quizMap.set(qd.title, existing);
            continue;
        }

        const quiz = await prisma.quiz.create({
            data: {
                title: qd.title, description: qd.description, duration: qd.duration,
                isPublished: true, authorId: author.id, courseId: course.id,
                groupId: group?.id || null, type: 'COURSE',
                questions: {
                    create: qd.questions.map((q, i) => ({
                        questionText: q.questionText, options: q.options,
                        correctOption: q.correctOption, order: i + 1,
                    })),
                },
            },
        });
        quizMap.set(qd.title, quiz);
    }
    console.log(`✅ Seeded ${quizDefs.length} quizzes`);

    // ═══════════════════════════════════════════════
    // 10. QUIZ ATTEMPTS
    // ═══════════════════════════════════════════════
    console.log('📊 Seeding quiz attempts...');

    const attemptDefs: { email: string; quizTitle: string; score: number; total: number }[] = [
        { email: 'yassine@eduplus.tn', quizTitle: 'Quiz Fractions — 7ème', score: 3, total: 4 },
        { email: 'ali@eduplus.tn', quizTitle: 'Quiz Fractions — 7ème', score: 4, total: 4 },
        { email: 'amine@eduplus.tn', quizTitle: 'Quiz Fractions — 7ème', score: 2, total: 4 },
        { email: 'adam@eduplus.tn', quizTitle: 'Quiz Fonctions — 9ème', score: 2, total: 3 },
        { email: 'sami@eduplus.tn', quizTitle: 'Quiz Fonctions — 9ème', score: 3, total: 3 },
        { email: 'lina@eduplus.tn', quizTitle: 'Quiz Analyse — Bac', score: 4, total: 4 },
        { email: 'khalil@eduplus.tn', quizTitle: 'Quiz Analyse — Bac', score: 3, total: 4 },
        { email: 'yasmine@eduplus.tn', quizTitle: 'Quiz Analyse — Bac', score: 2, total: 4 },
        { email: 'ayoub@eduplus.tn', quizTitle: 'اختبار القراءة — الثالثة ابتدائي', score: 3, total: 3 },
        { email: 'yassine@eduplus.tn', quizTitle: 'اختبار النحو — السابعة', score: 2, total: 3 },
        { email: 'salma@eduplus.tn', quizTitle: 'اختبار النحو — السابعة', score: 3, total: 3 },
        { email: 'nour@eduplus.tn', quizTitle: 'Quiz — Forces et Mouvements', score: 3, total: 4 },
        { email: 'omar@eduplus.tn', quizTitle: 'Quiz — Forces et Mouvements', score: 4, total: 4 },
        { email: 'adam@eduplus.tn', quizTitle: 'Quiz — Électricité 9ème', score: 2, total: 3 },
        { email: 'rim@eduplus.tn', quizTitle: 'Quiz — Électricité 9ème', score: 3, total: 3 },
        { email: 'mariem@eduplus.tn', quizTitle: 'English B1 Grammar Quiz', score: 3, total: 4 },
        { email: 'sami@eduplus.tn', quizTitle: 'English B1 Grammar Quiz', score: 2, total: 4 },
        { email: 'mariem@eduplus.tn', quizTitle: 'Quiz Français A2 — Conjugaison', score: 2, total: 3 },
    ];

    let attemptCount = 0;
    for (const a of attemptDefs) {
        const student = userMap.get(a.email);
        const quiz = quizMap.get(a.quizTitle);
        if (!student || !quiz) continue;
        const existing = await prisma.quizAttempt.findFirst({ where: { userId: student.id, quizId: quiz.id } });
        if (existing) continue;
        await prisma.quizAttempt.create({
            data: {
                userId: student.id, quizId: quiz.id,
                score: a.score, totalQuestions: a.total,
                startedAt: daysAgo(Math.floor(Math.random() * 14) + 1),
                completedAt: daysAgo(Math.floor(Math.random() * 13)),
            },
        });
        attemptCount++;
    }
    console.log(`✅ Seeded ${attemptCount} quiz attempts`);

    // ═══════════════════════════════════════════════
    // 11. LESSON PROGRESS
    // ═══════════════════════════════════════════════
    console.log('📈 Seeding lesson progress...');

    const allCourses = await prisma.course.findMany({
        include: { modules: { include: { lessons: { select: { id: true }, orderBy: { order: 'asc' } } }, orderBy: { order: 'asc' } } },
    });
    const courseLessons = new Map<string, number[]>();
    for (const c of allCourses) {
        courseLessons.set(c.title, c.modules.flatMap(m => m.lessons.map(l => l.id)));
    }

    // [email, courseTitle, percentComplete]
    const progressDefs: [string, string, number][] = [
        // Arabic 3ème Primaire
        ['ayoub@eduplus.tn', 'القراءة والفهم — الثالثة ابتدائي', 100],
        // Arabic 7ème
        ['yassine@eduplus.tn', 'قواعد النحو — السابعة أساسي', 100],
        ['salma@eduplus.tn', 'قواعد النحو — السابعة أساسي', 66],
        // Arabic 8ème
        ['nour@eduplus.tn', 'التعبير الكتابي — الثامنة أساسي', 80],
        // Math 7ème
        ['yassine@eduplus.tn', 'Calcul Numérique et Algèbre — 7ème', 100],
        ['ali@eduplus.tn', 'Calcul Numérique et Algèbre — 7ème', 60],
        ['amine@eduplus.tn', 'Calcul Numérique et Algèbre — 7ème', 50],
        // Math 9ème
        ['adam@eduplus.tn', 'Fonctions et Équations — 9ème', 100],
        ['sami@eduplus.tn', 'Fonctions et Équations — 9ème', 50],
        // Math Bac
        ['lina@eduplus.tn', 'Analyse Mathématique — Bac', 80],
        ['khalil@eduplus.tn', 'Analyse Mathématique — Bac', 60],
        ['yasmine@eduplus.tn', 'Analyse Mathématique — Bac', 40],
        // Physics 8ème
        ['nour@eduplus.tn', 'Forces et Mouvements — 8ème', 100],
        ['omar@eduplus.tn', 'Forces et Mouvements — 8ème', 80],
        // Physics 9ème
        ['adam@eduplus.tn', 'Électricité et Circuits — 9ème', 66],
        ['rim@eduplus.tn', 'Électricité et Circuits — 9ème', 50],
        // Physics Bac
        ['lina@eduplus.tn', 'Mécanique du Point — Bac', 50],
        ['mehdi.student@eduplus.tn', 'Mécanique du Point — Bac', 75],
        // English
        ['mariem@eduplus.tn', 'English Fundamentals — Level B1', 66],
        ['sami@eduplus.tn', 'English Fundamentals — Level B1', 33],
        ['wael@eduplus.tn', 'Advanced English — Level B2', 100],
        // French
        ['mariem@eduplus.tn', 'Français Élémentaire — Niveau A2', 100],
        ['amira@eduplus.tn', 'Français Avancé — Niveau C1', 50],
        ['yasmine@eduplus.tn', 'Français Avancé — Niveau C1', 80],
    ];

    let progressCount = 0;
    for (const [email, courseTitle, pct] of progressDefs) {
        const student = userMap.get(email);
        const lessons = courseLessons.get(courseTitle);
        if (!student || !lessons || lessons.length === 0) continue;
        const num = Math.max(1, Math.round((pct / 100) * lessons.length));
        for (const lessonId of lessons.slice(0, num)) {
            const existing = await prisma.lessonProgress.findFirst({ where: { userId: student.id, lessonId } });
            if (!existing) {
                await prisma.lessonProgress.create({ data: { userId: student.id, lessonId, completedAt: daysAgo(Math.floor(Math.random() * 20)) } });
                progressCount++;
            }
        }
    }
    console.log(`✅ Seeded ${progressCount} lesson progress records`);

    // ═══════════════════════════════════════════════
    // 12. LIVE SESSIONS (4 ended + 4 scheduled)
    // ═══════════════════════════════════════════════
    console.log('🎥 Seeding live sessions...');

    const sessionDefs = [
        { title: 'Révision Fractions — Examen', groupKey: '7ème Base:G1:201', trainer: trainer1, status: 'ENDED', scheduledAt: daysAgo(7), startedAt: daysAgo(7), endedAt: new Date(daysAgo(7).getTime() + 3600000), recordingUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        { title: 'TD Forces et Mouvements', groupKey: '8ème Base:G1:202', trainer: trainer3, status: 'ENDED', scheduledAt: daysAgo(5), startedAt: daysAgo(5), endedAt: new Date(daysAgo(5).getTime() + 5400000), recordingUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        { title: 'English Conversation Practice', groupKey: 'Anglais B1:G1:400', trainer: trainer2, status: 'ENDED', scheduledAt: daysAgo(3), startedAt: daysAgo(3), endedAt: new Date(daysAgo(3).getTime() + 3600000), recordingUrl: null },
        { title: 'مراجعة النحو — درس مباشر', groupKey: '7ème Base:G1:200', trainer: trainer4, status: 'ENDED', scheduledAt: daysAgo(2), startedAt: daysAgo(2), endedAt: new Date(daysAgo(2).getTime() + 3600000), recordingUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
        { title: 'Préparation Bac — Analyse', groupKey: 'Bac:G1:301', trainer: trainer1, status: 'SCHEDULED', scheduledAt: hoursFromNow(24), startedAt: null, endedAt: null, recordingUrl: null },
        { title: 'Circuits Électriques — Contrôle', groupKey: '9ème Base:G1:202', trainer: trainer3, status: 'SCHEDULED', scheduledAt: hoursFromNow(48), startedAt: null, endedAt: null, recordingUrl: null },
        { title: 'Français C1 — Expression Orale', groupKey: 'Français C1:G1:401', trainer: trainer2, status: 'SCHEDULED', scheduledAt: hoursFromNow(72), startedAt: null, endedAt: null, recordingUrl: null },
        { title: 'مراجعة التعبير الكتابي — الثامنة', groupKey: '8ème Base:G1:200', trainer: trainer4, status: 'SCHEDULED', scheduledAt: hoursFromNow(96), startedAt: null, endedAt: null, recordingUrl: null },
    ];

    let sessionCount = 0;
    for (const sess of sessionDefs) {
        if (!sess.trainer) continue;
        const group = groupMap.get(sess.groupKey);
        if (!group) continue;
        const existing = await prisma.liveSession.findFirst({ where: { title: sess.title, trainerId: sess.trainer.id, groupId: group.id } });
        if (existing) continue;
        const suffix = Math.random().toString(36).substring(2, 10);
        await prisma.liveSession.create({
            data: {
                title: sess.title, roomName: `eduplus-g${group.id}-${suffix}`,
                groupId: group.id, trainerId: sess.trainer.id, status: sess.status,
                scheduledAt: sess.scheduledAt, startedAt: sess.startedAt,
                endedAt: sess.endedAt, recordingUrl: sess.recordingUrl,
            },
        });
        sessionCount++;
    }
    console.log(`✅ Seeded ${sessionCount} live sessions`);

    // ═══════════════════════════════════════════════
    // 13. PLACEMENT TESTS
    // ═══════════════════════════════════════════════
    console.log('📝 Seeding placement tests...');

    const testDefs = [
        {
            title: 'Test de Placement — Anglais', language: 'ENGLISH', isPublished: true,
            questions: [
                { questionText: '"She ___ to school every day."', options: ['go', 'goes', 'going', 'gone'], correctOption: 1, order: 1 },
                { questionText: 'Choose the correct sentence:', options: ['I have went yesterday.', 'I went there yesterday.', 'I going yesterday.', 'I was went yesterday.'], correctOption: 1, order: 2 },
                { questionText: '"If I ___ rich, I would travel."', options: ['am', 'was', 'were', 'be'], correctOption: 2, order: 3 },
                { questionText: 'Passive of "They built a house":', options: ['A house was built.', 'A house is built.', 'A house built.', 'A house was build.'], correctOption: 0, order: 4 },
                { questionText: 'Synonym of "happy":', options: ['Sad', 'Joyful', 'Angry', 'Tired'], correctOption: 1, order: 5 },
                { questionText: '"I have lived here ___ 2015."', options: ['for', 'since', 'from', 'during'], correctOption: 1, order: 6 },
                { questionText: '"Ubiquitous" means:', options: ['Rare', 'Present everywhere', 'Invisible', 'Dangerous'], correctOption: 1, order: 7 },
                { questionText: '"Not only ___ late, but he forgot."', options: ['he was', 'was he', 'he is', 'is he'], correctOption: 1, order: 8 },
                { questionText: '"The man ___ car was stolen..."', options: ['who', 'which', 'whose', 'whom'], correctOption: 2, order: 9 },
                { questionText: '"Had I known, I ___ differently."', options: ['would act', 'would have acted', 'will act', 'acted'], correctOption: 1, order: 10 },
            ],
        },
        {
            title: 'Test de Placement — Français', language: 'FRENCH', isPublished: true,
            questions: [
                { questionText: 'Conjuguez "être" : "Nous ___"', options: ['sont', 'sommes', 'êtes', 'suis'], correctOption: 1, order: 1 },
                { questionText: 'Pluriel de "cheval" :', options: ['chevals', 'chevaux', 'chevales', 'chevauls'], correctOption: 1, order: 2 },
                { questionText: '"Si j\'avais su, je ___ venu."', options: ['aurais', 'serais', 'avais', 'étais'], correctOption: 1, order: 3 },
                { questionText: 'Participe passé de "faire" :', options: ['fait', 'fais', 'faisé', 'faisant'], correctOption: 0, order: 4 },
                { questionText: 'Synonyme de "épuisé" :', options: ['Content', 'Fatigué', 'Rapide', 'Curieux'], correctOption: 1, order: 5 },
                { questionText: '"Le livre ___ je parle est intéressant."', options: ['que', 'qui', 'dont', 'où'], correctOption: 2, order: 6 },
                { questionText: 'Subjonctif de "avoir" : "que tu ___"', options: ['as', 'aies', 'ais', 'auras'], correctOption: 1, order: 7 },
                { questionText: 'Qu\'est-ce qu\'un "euphémisme" ?', options: ['Exagération', 'Atténuation', 'Comparaison', 'Répétition'], correctOption: 1, order: 8 },
                { questionText: '"Il est parti ___ qu\'il pleuvait."', options: ['malgré', 'bien', 'alors', 'quoique'], correctOption: 2, order: 9 },
                { questionText: '"Nonobstant les difficultés, il ___"', options: ['abandonna', 'poursuivit', 'ignora', 'regretta'], correctOption: 1, order: 10 },
            ],
        },
        {
            title: 'Test de Placement — Espagnol', language: 'SPANISH', isPublished: true,
            questions: [
                { questionText: '"Yo ___ estudiante."', options: ['es', 'soy', 'estoy', 'ser'], correctOption: 1, order: 1 },
                { questionText: '"Ella ___ al cine ayer."', options: ['va', 'fue', 'iba', 'irá'], correctOption: 1, order: 2 },
                { questionText: 'Plural de "lápiz" :', options: ['lápizes', 'lápices', 'lápizs', 'lápicez'], correctOption: 1, order: 3 },
                { questionText: '"Si pudiera, ___ a España."', options: ['voy', 'iré', 'iría', 'fui'], correctOption: 2, order: 4 },
                { questionText: '"Amable" significa :', options: ['Triste', 'Gentil', 'Rápido', 'Fuerte'], correctOption: 1, order: 5 },
            ],
        },
        {
            title: 'Test de Placement — Allemand', language: 'GERMAN', isPublished: true,
            questions: [
                { questionText: '"Ich ___ Schüler."', options: ['bist', 'bin', 'ist', 'sind'], correctOption: 1, order: 1 },
                { questionText: '"Gestern ___ ich ins Kino gegangen."', options: ['habe', 'bin', 'war', 'hatte'], correctOption: 1, order: 2 },
                { questionText: 'Plural von "das Kind" :', options: ['die Kinder', 'die Kinds', 'die Kindern', 'die Kindere'], correctOption: 0, order: 3 },
                { questionText: '"Wenn ich reich ___, würde ich reisen."', options: ['bin', 'wäre', 'war', 'sei'], correctOption: 1, order: 4 },
                { questionText: '"Fleißig" bedeutet :', options: ['Faul', 'Fleissig/Hardworking', 'Traurig', 'Schnell'], correctOption: 1, order: 5 },
            ],
        },
    ];

    for (const td of testDefs) {
        const existing = await prisma.placementTest.findFirst({ where: { language: td.language, isPublished: true } });
        if (existing) continue;
        await prisma.placementTest.create({
            data: { title: td.title, language: td.language, isPublished: td.isPublished, questions: { create: td.questions } },
        });
    }
    console.log(`✅ Seeded ${testDefs.length} placement tests`);

    // ═══════════════════════════════════════════════
    // 14. NOTIFICATIONS
    // ═══════════════════════════════════════════════
    console.log('🔔 Seeding notifications...');

    const notifDefs = [
        { title: '🎉 Bienvenue sur EduPlus Academy !', message: 'Explorez vos cours et commencez votre parcours vers l\'excellence.', target: 'ALL', type: 'SYSTEM', createdAt: daysAgo(30) },
        { title: '📢 Mise à jour plateforme', message: 'Nouvelles fonctionnalités : messagerie, sessions en direct et notifications.', target: 'ALL', type: 'ADMIN', createdAt: daysAgo(14) },
        { title: '📚 Nouveau cours d\'arabe publié', message: 'Fatma Gharbi a publié "القراءة والفهم" pour le cycle primaire avec du contenu interactif.', target: 'STUDENTS', type: 'COURSE', createdAt: daysAgo(10) },
        { title: '🎥 Session en direct : Maths 7ème', message: 'Session de révision des fractions programmée. Connectez-vous !', target: 'STUDENTS', type: 'LIVE', createdAt: daysAgo(8) },
        { title: '🎬 Enregistrement disponible', message: 'L\'enregistrement de "Révision Fractions" est maintenant en ligne.', target: 'STUDENTS', type: 'LIVE', createdAt: daysAgo(6) },
        { title: '📖 Cours de langues mis à jour', message: 'Sarah Mansour a enrichi ses cours d\'anglais et de français avec du nouveau contenu.', target: 'STUDENTS', type: 'COURSE', createdAt: daysAgo(5) },
        { title: '🏫 Inscriptions ouvertes', message: 'Les inscriptions pour le trimestre 2 sont ouvertes !', target: 'ALL', type: 'ADMIN', createdAt: daysAgo(3) },
        { title: '👨‍🏫 Message aux formateurs', message: 'Programmez vos sessions et gérez vos cours depuis le tableau de bord.', target: 'TRAINERS', type: 'ADMIN', createdAt: daysAgo(2) },
        { title: '📝 Tests de placement disponibles', message: 'Tests en Anglais, Français, Espagnol et Allemand disponibles.', target: 'STUDENTS', type: 'SYSTEM', createdAt: daysAgo(1) },
        { title: '⚡ Maintenance prévue', message: 'La plateforme sera brièvement indisponible dimanche à 3h du matin.', target: 'ALL', type: 'SYSTEM', createdAt: hoursAgo(12) },
    ];

    for (const n of notifDefs) {
        const existing = await prisma.notification.findFirst({ where: { title: n.title } });
        if (existing) continue;
        const notif = await prisma.notification.create({ data: { title: n.title, message: n.message, target: n.target, type: n.type, createdAt: n.createdAt } });
        const readers = ['yassine@eduplus.tn', 'amine@eduplus.tn', 'nour@eduplus.tn'];
        for (const email of readers) {
            const student = userMap.get(email);
            if (!student) continue;
            if (n.createdAt.getTime() < daysAgo(5).getTime() || Math.random() > 0.5) {
                await prisma.notificationRead.create({ data: { userId: student.id, notificationId: notif.id } }).catch(() => {});
            }
        }
    }
    console.log(`✅ Seeded ${notifDefs.length} notifications`);

    // ═══════════════════════════════════════════════
    // 15. CONVERSATIONS + MESSAGES
    // ═══════════════════════════════════════════════
    console.log('💬 Seeding conversations...');

    const yassine = userMap.get('yassine@eduplus.tn');
    const amineUser = userMap.get('amine@eduplus.tn');
    const mariemUser = userMap.get('mariem@eduplus.tn');
    const aliUser = userMap.get('ali@eduplus.tn');
    const ayoubUser = userMap.get('ayoub@eduplus.tn');

    // DM: Yassine ↔ Amine (classmates)
    if (yassine && amineUser) {
        const existing = await prisma.conversation.findFirst({
            where: { type: 'DIRECT', AND: [{ participants: { some: { userId: yassine.id } } }, { participants: { some: { userId: amineUser.id } } }] },
        });
        if (!existing) {
            const dm = await prisma.conversation.create({
                data: { type: 'DIRECT', participants: { create: [{ userId: yassine.id }, { userId: amineUser.id }] } },
            });
            const msgs = [
                { senderId: yassine.id, content: 'Salut Amine ! Tu as compris l\'exercice 3 des fractions ?', createdAt: hoursAgo(48) },
                { senderId: amineUser.id, content: 'Oui, il faut simplifier d\'abord avec le PGCD.', createdAt: hoursAgo(47) },
                { senderId: yassine.id, content: 'Ah d\'accord, je vais réessayer. Merci !', createdAt: hoursAgo(46) },
                { senderId: amineUser.id, content: 'Tu viens à la session en direct demain ?', createdAt: hoursAgo(45) },
                { senderId: yassine.id, content: 'Oui bien sûr, je ne la raterai pas 👍', createdAt: hoursAgo(44) },
            ];
            for (const msg of msgs) {
                await prisma.message.create({ data: { content: msg.content, type: 'TEXT', senderId: msg.senderId, conversationId: dm.id, createdAt: msg.createdAt } });
            }
        }
    }

    // DM: Mariem ↔ Trainer2 (about English)
    if (mariemUser && trainer2) {
        const existing = await prisma.conversation.findFirst({
            where: { type: 'DIRECT', AND: [{ participants: { some: { userId: mariemUser.id } } }, { participants: { some: { userId: trainer2.id } } }] },
        });
        if (!existing) {
            const dm = await prisma.conversation.create({
                data: { type: 'DIRECT', participants: { create: [{ userId: mariemUser.id }, { userId: trainer2.id }] } },
            });
            const msgs = [
                { senderId: mariemUser.id, content: 'Bonjour Madame Sarah, j\'ai une question sur les conditionals.', createdAt: hoursAgo(24) },
                { senderId: trainer2.id, content: 'Bonjour Mariem ! Bien sûr, posez votre question.', createdAt: hoursAgo(23) },
                { senderId: mariemUser.id, content: 'Quelle est la différence entre second et third conditional ?', createdAt: hoursAgo(22) },
                { senderId: trainer2.id, content: 'Le second parle d\'hypothèses présentes ("If I were..."), le third de situations impossibles passées ("If I had...").', createdAt: hoursAgo(21) },
                { senderId: mariemUser.id, content: 'Merci beaucoup ! C\'est clair maintenant 😊', createdAt: hoursAgo(20) },
            ];
            for (const msg of msgs) {
                await prisma.message.create({ data: { content: msg.content, type: 'TEXT', senderId: msg.senderId, conversationId: dm.id, createdAt: msg.createdAt } });
            }
        }
    }

    // DM: Ayoub's parent ↔ Trainer4 (about Arabic class - Primaire)
    if (ayoubUser && trainer4) {
        const existing = await prisma.conversation.findFirst({
            where: { type: 'DIRECT', AND: [{ participants: { some: { userId: ayoubUser.id } } }, { participants: { some: { userId: trainer4.id } } }] },
        });
        if (!existing) {
            const dm = await prisma.conversation.create({
                data: { type: 'DIRECT', participants: { create: [{ userId: ayoubUser.id }, { userId: trainer4.id }] } },
            });
            const msgs = [
                { senderId: ayoubUser.id, content: 'السلام عليكم أستاذة فاطمة، أيوب يسأل عن واجب القراءة', createdAt: hoursAgo(36) },
                { senderId: trainer4.id, content: 'وعليكم السلام! الواجب هو قراءة نصّ "الفلاح والشجرة" والإجابة عن أسئلة الفهم', createdAt: hoursAgo(35) },
                { senderId: ayoubUser.id, content: 'شكراً جزيلاً أستاذة 🙏', createdAt: hoursAgo(34) },
            ];
            for (const msg of msgs) {
                await prisma.message.create({ data: { content: msg.content, type: 'TEXT', senderId: msg.senderId, conversationId: dm.id, createdAt: msg.createdAt } });
            }
        }
    }

    // Group chat: Maths 7ème révisions
    if (trainer1 && yassine && amineUser) {
        const existing = await prisma.conversation.findFirst({ where: { name: 'Maths 7ème — Révisions', type: 'GROUP' } });
        if (!existing) {
            const ids = [trainer1.id, yassine.id, amineUser.id];
            if (aliUser) ids.push(aliUser.id);
            const groupConv = await prisma.conversation.create({
                data: { name: 'Maths 7ème — Révisions', type: 'GROUP', participants: { create: ids.map(id => ({ userId: id })) } },
            });
            const msgs = [
                { senderId: trainer1.id, content: 'Bonjour à tous ! Ce groupe est dédié aux révisions de maths 7ème.', createdAt: hoursAgo(72) },
                { senderId: trainer1.id, content: 'Posez vos questions ici, je répondrai dans la journée.', createdAt: hoursAgo(71) },
                { senderId: yassine.id, content: 'Merci professeur ! Des exercices supplémentaires sur les fractions ?', createdAt: hoursAgo(70) },
                { senderId: amineUser.id, content: 'Oui moi aussi je suis intéressé !', createdAt: hoursAgo(69) },
                { senderId: trainer1.id, content: 'Je prépare une série d\'exercices et je la partage dans le cours.', createdAt: hoursAgo(68) },
            ];
            if (aliUser) msgs.push({ senderId: aliUser.id, content: 'Super, merci professeur Ahmed 👍', createdAt: hoursAgo(67) });
            for (const msg of msgs) {
                await prisma.message.create({ data: { content: msg.content, type: 'TEXT', senderId: msg.senderId, conversationId: groupConv.id, createdAt: msg.createdAt } });
            }
        }
    }
    console.log('✅ Seeded conversations and messages');

    // ═══════════════════════════════════════════════
    // 15. GAMIFICATION — Achievements, XP, Streaks
    // ═══════════════════════════════════════════════
    console.log('🏆 Seeding gamification data...');

    // 15a. Seed Achievement definitions
    const achievementDefs = [
        { key: 'FIRST_LESSON', title: 'Premier Pas', description: 'Compléter votre première leçon', icon: '🌟', xpReward: 10, category: 'LESSONS', threshold: 1 },
        { key: 'LESSON_10', title: 'Lecteur Assidu', description: 'Compléter 10 leçons', icon: '📚', xpReward: 25, category: 'LESSONS', threshold: 10 },
        { key: 'LESSON_25', title: 'Dévoreur de Savoir', description: 'Compléter 25 leçons', icon: '📖', xpReward: 40, category: 'LESSONS', threshold: 25 },
        { key: 'LESSON_50', title: 'Encyclopédiste', description: 'Compléter 50 leçons', icon: '🏛️', xpReward: 75, category: 'LESSONS', threshold: 50 },
        { key: 'FIRST_COURSE', title: 'Maître du Cours', description: 'Terminer votre premier cours entier', icon: '🏆', xpReward: 50, category: 'COURSES', threshold: 1 },
        { key: 'COURSE_3', title: 'Étudiant Modèle', description: 'Terminer 3 cours', icon: '🎓', xpReward: 75, category: 'COURSES', threshold: 3 },
        { key: 'COURSE_5', title: 'Champion Académique', description: 'Terminer 5 cours', icon: '👑', xpReward: 100, category: 'COURSES', threshold: 5 },
        { key: 'QUIZ_FIRST', title: 'Première Épreuve', description: 'Compléter votre premier quiz', icon: '✅', xpReward: 15, category: 'QUIZZES', threshold: 1 },
        { key: 'QUIZ_5', title: 'Examinateur', description: 'Compléter 5 quiz', icon: '📝', xpReward: 40, category: 'QUIZZES', threshold: 5 },
        { key: 'QUIZ_ACE', title: 'Génie du Quiz', description: 'Obtenir un score parfait (100%)', icon: '🧠', xpReward: 30, category: 'QUIZZES', threshold: 1 },
        { key: 'STREAK_3', title: 'Série en Feu', description: 'Maintenir une série de 3 jours', icon: '🔥', xpReward: 20, category: 'STREAKS', threshold: 3 },
        { key: 'STREAK_7', title: 'Semaine Parfaite', description: 'Maintenir une série de 7 jours', icon: '💪', xpReward: 50, category: 'STREAKS', threshold: 7 },
        { key: 'STREAK_30', title: 'Imbattable', description: 'Maintenir une série de 30 jours', icon: '⚡', xpReward: 100, category: 'STREAKS', threshold: 30 },
        { key: 'XP_100', title: 'Étoile Montante', description: 'Atteindre 100 XP', icon: '⭐', xpReward: 0, category: 'XP', threshold: 100 },
        { key: 'XP_500', title: 'Diamant Brut', description: 'Atteindre 500 XP', icon: '💎', xpReward: 0, category: 'XP', threshold: 500 },
        { key: 'XP_1000', title: 'Légende', description: 'Atteindre 1000 XP', icon: '🏅', xpReward: 0, category: 'XP', threshold: 1000 },
    ];

    const achievementMap = new Map<string, any>();
    for (const def of achievementDefs) {
        const ach = await prisma.achievement.upsert({
            where: { key: def.key },
            update: { title: def.title, description: def.description, icon: def.icon, xpReward: def.xpReward, category: def.category, threshold: def.threshold },
            create: def,
        });
        achievementMap.set(def.key, ach);
    }
    console.log(`✅ Seeded ${achievementDefs.length} achievements`);

    // 15b. Seed UserGamification records + UserAchievements for active students
    // IMPORTANT: Only students who are verified AND in groups get gamification data.
    // The leaderboard filters by group membership, so this data must respect group assignments.
    interface GamDef {
        email: string;
        totalXp: number;
        currentStreak: number;
        longestStreak: number;
        lessonsCompleted: number;
        coursesCompleted: number;
        quizzesCompleted: number;
        lastActiveDate: Date;
        achievements: string[]; // achievement keys
    }

    const gamDefs: GamDef[] = [
        // ── GROUP: 7ème Base (Math G1:201 / Arabe G1:200) ──
        // yassine → [7ème Base:G1:201, 7ème Base:G1:200]
        { email: 'yassine@eduplus.tn', totalXp: 520, currentStreak: 7, longestStreak: 12, lessonsCompleted: 18, coursesCompleted: 2, quizzesCompleted: 3, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'STREAK_7', 'XP_100', 'XP_500'] },
        // salma → [7ème Base:G1:200]
        { email: 'salma@eduplus.tn', totalXp: 180, currentStreak: 3, longestStreak: 5, lessonsCompleted: 8, coursesCompleted: 0, quizzesCompleted: 1, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },
        // ali → [7ème Base:G1:201]
        { email: 'ali@eduplus.tn', totalXp: 290, currentStreak: 5, longestStreak: 8, lessonsCompleted: 12, coursesCompleted: 1, quizzesCompleted: 2, lastActiveDate: daysAgo(1), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },

        // ── GROUP: 8ème Base (Physique G1:202 / Arabe G1:200) ──
        // nour → [8ème Base:G1:202, 8ème Base:G1:200]
        { email: 'nour@eduplus.tn', totalXp: 340, currentStreak: 4, longestStreak: 6, lessonsCompleted: 14, coursesCompleted: 1, quizzesCompleted: 2, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },

        // ── GROUP: 9ème Base (Math G1:201 / Physique G1:202) ──
        // adam → [9ème Base:G1:201, 9ème Base:G1:202]
        { email: 'adam@eduplus.tn', totalXp: 410, currentStreak: 6, longestStreak: 10, lessonsCompleted: 16, coursesCompleted: 2, quizzesCompleted: 3, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },
        // rim → [9ème Base:G1:202]
        { email: 'rim@eduplus.tn', totalXp: 150, currentStreak: 2, longestStreak: 4, lessonsCompleted: 6, coursesCompleted: 0, quizzesCompleted: 1, lastActiveDate: daysAgo(1), achievements: ['FIRST_LESSON', 'QUIZ_FIRST', 'XP_100'] },
        // sami → [9ème Base:G1:201, Anglais B1:G1:400]
        { email: 'sami@eduplus.tn', totalXp: 310, currentStreak: 4, longestStreak: 7, lessonsCompleted: 13, coursesCompleted: 1, quizzesCompleted: 2, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },

        // ── GROUP: Bac (Math G1:301 / Physique G1:302) ──
        // lina → [Bac:G1:301, Bac:G1:302]
        { email: 'lina@eduplus.tn', totalXp: 680, currentStreak: 10, longestStreak: 15, lessonsCompleted: 22, coursesCompleted: 3, quizzesCompleted: 4, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'COURSE_3', 'QUIZ_FIRST', 'QUIZ_ACE', 'STREAK_3', 'STREAK_7', 'XP_100', 'XP_500'] },
        // khalil → [Bac:G1:301]
        { email: 'khalil@eduplus.tn', totalXp: 220, currentStreak: 3, longestStreak: 5, lessonsCompleted: 10, coursesCompleted: 1, quizzesCompleted: 1, lastActiveDate: daysAgo(2), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },
        // yasmine → [Bac:G1:301, Français C1:G1:401]
        { email: 'yasmine@eduplus.tn', totalXp: 580, currentStreak: 9, longestStreak: 14, lessonsCompleted: 20, coursesCompleted: 2, quizzesCompleted: 3, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'QUIZ_ACE', 'STREAK_3', 'STREAK_7', 'XP_100', 'XP_500'] },

        // ── GROUP: 3ème Primaire (Arabe G1:100) ──
        // ayoub → [3ème Primaire:G1:100]
        { email: 'ayoub@eduplus.tn', totalXp: 360, currentStreak: 8, longestStreak: 8, lessonsCompleted: 10, coursesCompleted: 1, quizzesCompleted: 2, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'STREAK_7', 'XP_100'] },

        // ── GROUP: Langue Anglais B1 (G1:400) ──
        // mariem → [Anglais B1:G1:400, Français A2:G1:401]
        { email: 'mariem@eduplus.tn', totalXp: 450, currentStreak: 5, longestStreak: 9, lessonsCompleted: 15, coursesCompleted: 1, quizzesCompleted: 3, lastActiveDate: daysAgo(0), achievements: ['FIRST_LESSON', 'LESSON_10', 'FIRST_COURSE', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },

        // ── GROUP: Langue Français C1 (G1:401) ──
        // amira → [Français C1:G1:401]
        { email: 'amira@eduplus.tn', totalXp: 120, currentStreak: 2, longestStreak: 3, lessonsCompleted: 5, coursesCompleted: 0, quizzesCompleted: 1, lastActiveDate: daysAgo(1), achievements: ['FIRST_LESSON', 'QUIZ_FIRST', 'XP_100'] },

        // ── INDIVIDUAL STUDENTS (appear in global leaderboard, not group-filtered) ──
        // amine → IND (Math 7ème, no shared group)
        { email: 'amine@eduplus.tn', totalXp: 190, currentStreak: 3, longestStreak: 5, lessonsCompleted: 9, coursesCompleted: 0, quizzesCompleted: 1, lastActiveDate: daysAgo(1), achievements: ['FIRST_LESSON', 'QUIZ_FIRST', 'STREAK_3', 'XP_100'] },
    ];

    // NOTE: Edge-case students NOT seeded with gamification:
    // - rania@eduplus.tn → PENDING payment, no groups
    // - ines@eduplus.tn → Unverified user, no groups
    // - hana@eduplus.tn → No placement test done, no groups assigned yet
    // - omar@eduplus.tn → INDIVIDUAL only, separate group
    // - mehdi.student@eduplus.tn → INDIVIDUAL only, separate group
    // - wael@eduplus.tn → INDIVIDUAL language, separate group

    let gamCount = 0;
    let achCount = 0;
    for (const g of gamDefs) {
        const user = userMap.get(g.email);
        if (!user) continue;

        // Upsert UserGamification
        await prisma.userGamification.upsert({
            where: { userId: user.id },
            update: { totalXp: g.totalXp, currentStreak: g.currentStreak, longestStreak: g.longestStreak, lessonsCompleted: g.lessonsCompleted, coursesCompleted: g.coursesCompleted, quizzesCompleted: g.quizzesCompleted, lastActiveDate: g.lastActiveDate },
            create: { userId: user.id, totalXp: g.totalXp, currentStreak: g.currentStreak, longestStreak: g.longestStreak, lessonsCompleted: g.lessonsCompleted, coursesCompleted: g.coursesCompleted, quizzesCompleted: g.quizzesCompleted, lastActiveDate: g.lastActiveDate },
        });
        gamCount++;

        // Seed UserAchievements
        for (const achKey of g.achievements) {
            const ach = achievementMap.get(achKey);
            if (!ach) continue;
            const existing = await prisma.userAchievement.findFirst({ where: { userId: user.id, achievementId: ach.id } });
            if (!existing) {
                await prisma.userAchievement.create({ data: { userId: user.id, achievementId: ach.id, unlockedAt: daysAgo(Math.floor(Math.random() * 20)) } });
                achCount++;
            }
        }
    }
    console.log(`✅ Seeded ${gamCount} gamification profiles + ${achCount} user achievements`);

    // ═══════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════
    const indGroupCount = students.filter(s => s.individualGroups && s.individualGroups.length > 0)
        .reduce((sum, s) => sum + (s.individualGroups?.length || 0), 0);

    console.log('');
    console.log('════════════════════════════════════════════════════════════');
    console.log('🌿 SEED COMPLETE!');
    console.log('════════════════════════════════════════════════════════════');
    console.log('');
    console.log('📊 Data Summary:');
    console.log(`   Levels:          ${levelDefs.length}`);
    console.log(`   Packs:           ${Object.values(subjectsByCategory).flat().length + langPacks.length}`);
    console.log(`   Regular Groups:  ${groupDefs.length}`);
    console.log(`   Individual Groups: ${indGroupCount} (isIndividual=true, capacity=1)`);
    console.log(`   Specializations: ${specDefs.length}`);
    console.log(`   Users:           1 admin + 4 trainers + ${students.length} students`);
    console.log(`   Courses:         ${courseDefs.length} with rich multimedia content`);
    console.log(`   Enrollments:     ${enrollmentPairs.length}`);
    console.log(`   Quizzes:         ${quizDefs.length}`);
    console.log(`   Quiz Attempts:   ${attemptDefs.length}`);
    console.log(`   Lesson Progress: ${progressDefs.length} records`);
    console.log(`   Live Sessions:   ${sessionDefs.length} (4 ended + 4 scheduled)`);
    console.log(`   Placement Tests: ${testDefs.length}`);
    console.log(`   Notifications:   ${notifDefs.length}`);
    console.log(`   Conversations:   4 (3 DMs + 1 group)`);
    console.log(`   Achievements:    ${achievementDefs.length} definitions`);
    console.log(`   Gamification:    ${gamCount} profiles + ${achCount} user achievements`);
    console.log('');
    console.log('🔑 All passwords: password123');
    console.log('   Admin:    admin@eduplus.tn');
    console.log('   Trainers: trainer1-4@eduplus.tn');
    console.log('   Students: yassine, salma, ali, nour, adam, rim, lina, khalil, ayoub,');
    console.log('             amine, omar, mehdi.student, mariem, wael, amira,');
    console.log('             yasmine, sami, rania, ines, hana @eduplus.tn');
    console.log('');
    console.log('🧪 Trainer Constraints (verified):');
    console.log('   Ahmed  → Maths (1 subject, 3 classes: 7ème, 9ème, Bac)');
    console.log('   Sarah  → Anglais (2 classes: B1, B2) + Français (2 classes: A2, C1)');
    console.log('   Mehdi  → Physique-Chimie (1 subject, 3 classes: 8ème, 9ème, Bac)');
    console.log('   Fatma  → Arabe (1 subject, 3 classes: 3ème Prim, 7ème, 8ème)');
    console.log('');
    console.log('📦 Individual Groups (INDIVIDUAL subscriptions):');
    console.log('   amine    → IND-{id} (Math 7ème, pack 201)');
    console.log('   omar     → IND-{id} (Physics 8ème, pack 202)');
    console.log('   mehdi.s  → IND-{id} (Physics Bac, pack 302)');
    console.log('   wael     → IND-{id} (English B2, pack 400)');
    console.log('');
    console.log('📖 Rich Content Highlights:');
    console.log('   Arabic Primaire → Full Arabic reading passages, grammar, spelling');
    console.log('   All courses     → YouTube videos, Unsplash images, PDF worksheets');
    console.log('   TEXT lessons    → Substantial content for AI quiz generation');
    console.log('');
    console.log('🧪 Test Scenarios:');
    console.log('   • yassine  → Full academic (Math + Arabic, 100% progress, quiz scores)');
    console.log('   • ayoub    → Primaire student (Arabic 3ème, 100% progress)');
    console.log('   • mariem   → Language student (Eng B1 + Fr A2, quizzes, conversations)');
    console.log('   • lina     → Bac student (Math + Physics, high quiz scores)');
    console.log('   • amine    → INDIVIDUAL Math subscription');
    console.log('   • wael     → INDIVIDUAL English B2 subscription');
    console.log('   • rania    → PENDING subscription (payment not verified)');
    console.log('   • ines     → Unverified user');
    console.log('   • hana     → Needs placement test (has subs but no test results)');
    console.log('   • yasmine  → Mixed: Bac Math + French C1');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
