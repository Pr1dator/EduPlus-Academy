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
    const minutesFromNow = (m: number) => new Date(now.getTime() + m * 60000);

    console.log('🇹🇳 EduPlus Academy — Presentation Seed (Bac Sciences Expérimentales)');
    console.log('───────────────────────────────────────────────────────────────────');

    console.log('🧹 Cleaning existing dynamic data to avoid conflicts...');
    await prisma.userAchievement.deleteMany({});
    await prisma.message.deleteMany({});
    await prisma.conversationParticipant.deleteMany({});
    await prisma.conversation.deleteMany({});
    await prisma.notificationRead.deleteMany({});
    await prisma.notificationHidden.deleteMany({});
    await prisma.notification.deleteMany({});
    await prisma.placementTestQuestion.deleteMany({});
    await prisma.placementTest.deleteMany({});
    await prisma.liveSession.deleteMany({});
    await prisma.quizAttempt.deleteMany({});
    await prisma.quizQuestion.deleteMany({});
    await prisma.quiz.deleteMany({});
    await prisma.lessonProgress.deleteMany({});
    await prisma.enrollment.deleteMany({});
    await prisma.lesson.deleteMany({});
    await prisma.module.deleteMany({});
    await prisma.course.deleteMany({});
    await prisma.userSubscription.deleteMany({});
    // Language levels are renamed to English — delete old French-named ones so upsert creates fresh records
    // Group has onDelete: Cascade from Level, so groups are also removed
    await prisma.level.deleteMany({ where: { category: 'Language' } });


    // ═══════════════════════════════════════════════
    // 1. LEVELS — Tunisian curriculum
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
        { name: 'English A1', order: 20, category: 'Language' },
        { name: 'English A2', order: 21, category: 'Language' },
        { name: 'English B1', order: 22, category: 'Language' },
        { name: 'English B2', order: 23, category: 'Language' },
        { name: 'English C1', order: 24, category: 'Language' },
        { name: 'English C2', order: 25, category: 'Language' },
        { name: 'French A2', order: 31, category: 'Language' },
        { name: 'French B1', order: 32, category: 'Language' },
        { name: 'French B2', order: 33, category: 'Language' },
        { name: 'German A1', order: 40, category: 'Language' },
        { name: 'German A2', order: 41, category: 'Language' },
        { name: 'German B1', order: 42, category: 'Language' },
        { name: 'Spanish A1', order: 50, category: 'Language' },
        { name: 'Spanish A2', order: 51, category: 'Language' },
        { name: 'Spanish B1', order: 52, category: 'Language' },
        { name: 'Italian A1', order: 60, category: 'Language' },
        { name: 'Italian A2', order: 61, category: 'Language' },
        { name: 'Italian B1', order: 62, category: 'Language' },
    ];

    const levelMap = new Map<string, any>();
    for (const l of levelDefs) {
        const lv = await prisma.level.upsert({
            where: { name: l.name },
            update: { order: l.order, category: l.category },
            create: l,
        });
        levelMap.set(lv.name, lv);
    }
    console.log(`  ✓ ${levelDefs.length} niveaux`);

    // ═══════════════════════════════════════════════
    // 2. PACKS — Academic + Languages
    // ═══════════════════════════════════════════════
    console.log('📦 Seeding packs...');
    const packDefs = [
        // Bac Sciences Expérimentales (focus du démo)
        { id: 301, name: 'Mathématiques', category: 'SECOND', icon: 'brain', description: 'Pack Bac — Mathématiques (Sciences Expérimentales)', price: 180 },
        { id: 302, name: 'Physique-Chimie', category: 'SECOND', icon: 'bolt', description: 'Pack Bac — Physique-Chimie', price: 180 },
        { id: 303, name: 'Sciences de la Vie et de la Terre', category: 'SECOND', icon: 'dna', description: 'Pack Bac — SVT', price: 170 },
        { id: 305, name: 'Philosophie', category: 'SECOND', icon: 'feather', description: 'Pack Bac — Philosophie', price: 150 },
        // Autres niveaux (légers — pour démontrer la couverture)
        // ── Collège ──
        { id: 200, name: 'Arabe', category: 'COLLÈGE', icon: 'book-open', description: 'Pack Collège — Arabe', price: 150 },
        { id: 201, name: 'Mathématiques', category: 'COLLÈGE', icon: 'brain', description: 'Pack Collège — Mathématiques', price: 150 },
        { id: 202, name: 'Physique-Chimie', category: 'COLLÈGE', icon: 'bolt', description: 'Pack Collège — Physique-Chimie', price: 150 },
        { id: 203, name: 'SVT', category: 'COLLÈGE', icon: 'dna', description: 'Pack Collège — Sciences de la Vie et de la Terre', price: 150 },
        { id: 204, name: 'Français', category: 'COLLÈGE', icon: 'book', description: 'Pack Collège — Français', price: 150 },
        { id: 205, name: 'Anglais', category: 'COLLÈGE', icon: 'languages', description: 'Pack Collège — Anglais', price: 150 },
        // ── Primaire ──
        { id: 100, name: 'Arabe', category: 'PRIMARY', icon: 'book-open', description: 'Pack Primaire — Arabe', price: 120 },
        { id: 101, name: 'Mathématiques', category: 'PRIMARY', icon: 'brain', description: 'Pack Primaire — Mathématiques', price: 120 },
        { id: 102, name: 'Français', category: 'PRIMARY', icon: 'book', description: 'Pack Primaire — Français', price: 120 },
        { id: 103, name: 'Sciences', category: 'PRIMARY', icon: 'microscope', description: 'Pack Primaire — Sciences (Détection, Environnement)', price: 120 },
        // ── Langues ──
        { id: 400, name: 'Pack Anglais', category: 'Language', icon: 'languages', description: 'Apprenez l\'anglais avec nos formateurs certifiés', price: 150 },
        { id: 401, name: 'Pack Français', category: 'Language', icon: 'languages', description: 'Maîtrisez le français à votre rythme', price: 150 },
        { id: 402, name: 'Pack Allemand', category: 'Language', icon: 'languages', description: 'Apprenez l\'allemand avec Goethe-Zertifikat prep', price: 150 },
        { id: 403, name: 'Pack Espagnol', category: 'Language', icon: 'languages', description: 'Maîtrisez l\'espagnol avec DELE prep', price: 150 },
        { id: 404, name: 'Pack Italien', category: 'Language', icon: 'languages', description: 'Apprenez l\'italien avec CELI prep', price: 150 },
    ];
    for (const p of packDefs) {
        await prisma.pack.upsert({
            where: { id: p.id },
            update: { name: p.name, category: p.category, icon: p.icon, description: p.description, price: p.price },
            create: { id: p.id, name: p.name, category: p.category, icon: p.icon, description: p.description, price: p.price, durationMonths: 1 },
        });
    }
    console.log(`  ✓ ${packDefs.length} packs`);

    // ═══════════════════════════════════════════════
    // 3. USERS — Admin, Trainers, Star Student + Classmates
    // ═══════════════════════════════════════════════
    console.log('👥 Seeding users...');

    const admin = await prisma.user.upsert({
        where: { email: 'admin@eduplus.tn' },
        update: {},
        create: {
            email: 'admin@eduplus.tn', password: passwordHash, fullName: 'Salah Ben Ammar',
            role: Role.ADMIN, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 71 123 456', address: 'Tunis, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
            bio: 'Directeur Académique — EDU PLUS Academy',
        },
    });

    // === TRAINERS (Bac Sciences Expérimentales — TN) ===
    const trAhmed = await prisma.user.upsert({
        where: { email: 'ahmed.math@eduplus.tn' },
        update: {},
        create: {
            email: 'ahmed.math@eduplus.tn', password: passwordHash, fullName: 'Ahmed Trabelsi',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 22 111 222', address: 'Sousse, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ahmed',
            bio: 'Professeur agrégé de Mathématiques — 15 ans d\'expérience au lycée pilote de Sousse.',
        },
    });
    const trMehdi = await prisma.user.upsert({
        where: { email: 'mehdi.pc@eduplus.tn' },
        update: {},
        create: {
            email: 'mehdi.pc@eduplus.tn', password: passwordHash, fullName: 'Mehdi Karoui',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 22 333 444', address: 'Tunis, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mehdi',
            bio: 'Professeur de Physique-Chimie — Lycée Bourguiba de Tunis. Spécialiste en mécanique.',
        },
    });
    const trSalma = await prisma.user.upsert({
        where: { email: 'salma.svt@eduplus.tn' },
        update: {},
        create: {
            email: 'salma.svt@eduplus.tn', password: passwordHash, fullName: 'Salma Bouzid',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 22 555 666', address: 'Sfax, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=salma',
            bio: 'Doctorante en SVT — Faculté des Sciences de Tunis. Passionnée par la génétique.',
        },
    });
    const trKarim = await prisma.user.upsert({
        where: { email: 'karim.philo@eduplus.tn' },
        update: {},
        create: {
            email: 'karim.philo@eduplus.tn', password: passwordHash, fullName: 'Karim Chaabane',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 22 777 888', address: 'Tunis, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=karim',
            bio: 'Agrégé de Philosophie — Lycée Pilote de l\'Ariana.',
        },
    });
    const trSarah = await prisma.user.upsert({
        where: { email: 'sarah.english@eduplus.tn' },
        update: {},
        create: {
            email: 'sarah.english@eduplus.tn', password: passwordHash, fullName: 'Sarah Mansour',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 22 999 000', address: 'La Marsa, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
            bio: 'Cambridge-certified English instructor — 10+ years preparing Tunisian Bac students.',
        },
    });
    const trLena = await prisma.user.upsert({
        where: { email: 'lena.german@eduplus.tn' },
        update: {},
        create: {
            email: 'lena.german@eduplus.tn', password: passwordHash, fullName: 'Lena Fischer',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 23 111 222', address: 'Tunis, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lena',
            bio: 'Goethe-Institut certified — préparation aux examens A1-B2 en Tunisie.',
        },
    });
    const trDiego = await prisma.user.upsert({
        where: { email: 'diego.spanish@eduplus.tn' },
        update: {},
        create: {
            email: 'diego.spanish@eduplus.tn', password: passwordHash, fullName: 'Diego Hernández',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 23 333 444', address: 'Sidi Bou Saïd, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=diego',
            bio: 'Instituto Cervantes — préparation DELE avec 8 ans d\'expérience en Tunisie.',
        },
    });
    const trMarco = await prisma.user.upsert({
        where: { email: 'marco.italian@eduplus.tn' },
        update: {},
        create: {
            email: 'marco.italian@eduplus.tn', password: passwordHash, fullName: 'Marco Rossi',
            role: Role.TRAINER, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 23 555 666', address: 'La Marsa, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marco',
            bio: 'Università per Stranieri di Perugia — CELI examiner, cours immersifs en Tunisie.',
        },
    });

    // === STAR STUDENT — Rayen Mabrouk (Bac Sciences Expérimentales) ===
    const rayen = await prisma.user.upsert({
        where: { email: 'rayen@eduplus.tn' },
        update: {},
        create: {
            email: 'rayen@eduplus.tn', password: passwordHash, fullName: 'Rayen Mabrouk',
            role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            phone: '+216 99 123 456', address: 'Lac 2, Tunis, Tunisie',
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rayen-mabrouk',
            bio: 'Élève de Bac Sciences Expérimentales — Lycée Pilote de l\'Ariana. Objectif : Médecine.',
            studentGoal: 'Réussir le Bac avec mention Très Bien et intégrer la Faculté de Médecine de Tunis.',
        },
    });

    // === CLASSMATES (Bac SE — for leaderboard/messaging) ===
    const stYassine = await prisma.user.upsert({
        where: { email: 'yassine@eduplus.tn' },
        update: {},
        create: {
            email: 'yassine@eduplus.tn', password: passwordHash, fullName: 'Yassine Khaldi',
            role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=yassine',
            bio: 'Bac Sciences Expérimentales — passionné de chimie.',
        },
    });
    const stMariem = await prisma.user.upsert({
        where: { email: 'mariem@eduplus.tn' },
        update: {},
        create: {
            email: 'mariem@eduplus.tn', password: passwordHash, fullName: 'Mariem Jouini',
            role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mariem',
            bio: 'Bac SE — future ingénieur biomédical.',
        },
    });
    const stNour = await prisma.user.upsert({
        where: { email: 'nour@eduplus.tn' },
        update: {},
        create: {
            email: 'nour@eduplus.tn', password: passwordHash, fullName: 'Nour Belhaj',
            role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nour',
        },
    });
    const stHamza = await prisma.user.upsert({
        where: { email: 'hamza@eduplus.tn' },
        update: {},
        create: {
            email: 'hamza@eduplus.tn', password: passwordHash, fullName: 'Hamza Souissi',
            role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=hamza',
        },
    });
    // Language-focused student (for demo of new language packs)
    const stAya = await prisma.user.upsert({
        where: { email: 'aya@eduplus.tn' },
        update: {},
        create: {
            email: 'aya@eduplus.tn', password: passwordHash, fullName: 'Aya Ben Youssef',
            role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true,
            avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=aya',
            bio: 'Élève de 9ème Base — passionnée par les langues. Objectif : trilingue.',
            studentGoal: 'Maîtriser l\'allemand et l\'espagnol pour étudier en Europe.',
        },
    });

    console.log('  ✓ 1 admin, 8 trainers, 6 students (Rayen + 4 classmates + 1 langue)');

    // ═══════════════════════════════════════════════
    // 3b. NEW GMAIL STUDENTS — 15 detailed
    // ═══════════════════════════════════════════════
    // ── Bac SE ──
    const stAdam = await prisma.user.upsert({ where: { email: 'adam.benhajali@gmail.com' }, update: {}, create: { email: 'adam.benhajali@gmail.com', password: passwordHash, fullName: 'Adam Ben Hajali', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=adam-benhajali', bio: 'Bac SE — objectif INSAT Tunis.', studentGoal: 'Intégrer la prépa INSAT en filière MP.' } });
    const stRim = await prisma.user.upsert({ where: { email: 'rim.chaabani@gmail.com' }, update: {}, create: { email: 'rim.chaabani@gmail.com', password: passwordHash, fullName: 'Rim Chaabani', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=rim-chaabani', bio: 'Bac SE — future architecte à l\'ENAU.', phone: '+216 98 201 001' } });
    const stDonia = await prisma.user.upsert({ where: { email: 'donia.ferchichi@gmail.com' }, update: {}, create: { email: 'donia.ferchichi@gmail.com', password: passwordHash, fullName: 'Donia Ferchichi', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=donia-ferchichi', address: 'Sousse, Tunisie' } });
    const stLina = await prisma.user.upsert({ where: { email: 'lina.trabelsi@gmail.com' }, update: {}, create: { email: 'lina.trabelsi@gmail.com', password: passwordHash, fullName: 'Lina Trabelsi', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lina-trabelsi', bio: 'Bac SE + Allemand — rêve d\'études en Allemagne.', studentGoal: 'Obtenir le Goethe B2 et étudier à Berlin.' } });
    const stSamiG = await prisma.user.upsert({ where: { email: 'sami.gharbi@gmail.com' }, update: {}, create: { email: 'sami.gharbi@gmail.com', password: passwordHash, fullName: 'Sami Gharbi', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sami-gharbi', bio: 'Bac SE + Espagnol — passionné de chimie.', address: 'Monastir, Tunisie' } });
    const stKhalil = await prisma.user.upsert({ where: { email: 'khalil.bouzid@gmail.com' }, update: {}, create: { email: 'khalil.bouzid@gmail.com', password: passwordHash, fullName: 'Khalil Bouzid', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=khalil-bouzid', bio: 'Bac SE + Italien — prépare le CELI B1.' } });
    const stInesM = await prisma.user.upsert({ where: { email: 'ines.mansour@gmail.com' }, update: {}, create: { email: 'ines.mansour@gmail.com', password: passwordHash, fullName: 'Inès Mansour', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ines-mansour', address: 'Nabeul, Tunisie' } });
    const stAnis = await prisma.user.upsert({ where: { email: 'anis.slama@gmail.com' }, update: {}, create: { email: 'anis.slama@gmail.com', password: passwordHash, fullName: 'Anis Slama', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=anis-slama', address: 'Bizerte, Tunisie' } });
    // ── Collège ──
    const stLeila = await prisma.user.upsert({ where: { email: 'leila.karoui@gmail.com' }, update: {}, create: { email: 'leila.karoui@gmail.com', password: passwordHash, fullName: 'Leila Karoui', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=leila-karoui', bio: '7ème Base — passionnée par les maths et l\'arabe.' } });
    const stMehdiN = await prisma.user.upsert({ where: { email: 'mehdi.nasri@gmail.com' }, update: {}, create: { email: 'mehdi.nasri@gmail.com', password: passwordHash, fullName: 'Mehdi Nasri', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=mehdi-nasri', address: 'Sfax, Tunisie' } });
    const stSaraDridi = await prisma.user.upsert({ where: { email: 'sara.dridi@gmail.com' }, update: {}, create: { email: 'sara.dridi@gmail.com', password: passwordHash, fullName: 'Sara Dridi', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sara-dridi', bio: '9ème Base — apprend l\'anglais depuis 2 ans.' } });
    // ── Primaire ──
    const stFatma = await prisma.user.upsert({ where: { email: 'fatma.hamdi@gmail.com' }, update: {}, create: { email: 'fatma.hamdi@gmail.com', password: passwordHash, fullName: 'Fatma Hamdi', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=fatma-hamdi', address: 'Mahdia, Tunisie' } });
    const stOmar = await prisma.user.upsert({ where: { email: 'omar.belkhir@gmail.com' }, update: {}, create: { email: 'omar.belkhir@gmail.com', password: passwordHash, fullName: 'Omar Belkhir', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=omar-belkhir', address: 'Mahdia, Tunisie' } });
    // ── Language-only (standalone packs 400-404 → level = language level, NOT school year) ──
    const stSofia = await prisma.user.upsert({ where: { email: 'sofia.rodriguez@gmail.com' }, update: {}, create: { email: 'sofia.rodriguez@gmail.com', password: passwordHash, fullName: 'Sofia Rodriguez', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sofia-rodriguez', bio: 'Espagnol A2 + Italien B1 — étudiante à Sfax.', studentGoal: 'Obtenir le DELE A2 et le CELI B1.' } });
    const stJames = await prisma.user.upsert({ where: { email: 'james.wilson@gmail.com' }, update: {}, create: { email: 'james.wilson@gmail.com', password: passwordHash, fullName: 'James Wilson', role: Role.STUDENT, isVerified: true, isPaymentVerified: true, hasPassedPlacementTest: true, avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=james-wilson', bio: 'English B2 + German B1 — American expat in Tunis.', studentGoal: 'Reach German B2 for European work opportunities.' } });
    console.log('  ✓ 15 nouveaux étudiants gmail détaillés');

    // ═══════════════════════════════════════════════
    // 3c. BACKGROUND STUDENTS (30) — gmail, pour les statistiques
    // ═══════════════════════════════════════════════
    const bgDefs = [
        { email: 'ahmed.karray1@gmail.com',      fullName: 'Ahmed Karray',       packIds: [301,302,303,305],     xp: 320,  streak: 1 },
        { email: 'fatma.slama2@gmail.com',        fullName: 'Fatma Slama',         packIds: [301,302,303,305],     xp: 550,  streak: 3 },
        { email: 'youssef.dridi3@gmail.com',      fullName: 'Youssef Dridi',       packIds: [301,302,303,305],     xp: 780,  streak: 5 },
        { email: 'sirine.belhaj4@gmail.com',      fullName: 'Sirine Belhaj',       packIds: [301,302,303,305,400], xp: 1100, streak: 4 },
        { email: 'zied.gharbi5@gmail.com',        fullName: 'Zied Gharbi',         packIds: [302,303],             xp: 220,  streak: 0 },
        { email: 'asma.souissi6@gmail.com',       fullName: 'Asma Souissi',        packIds: [301,302,303,305],     xp: 670,  streak: 2 },
        { email: 'bilel.karoui7@gmail.com',       fullName: 'Bilel Karoui',        packIds: [301,305],             xp: 410,  streak: 1 },
        { email: 'emna.nasri8@gmail.com',         fullName: 'Emna Nasri',          packIds: [301,302,303,305,400], xp: 1350, streak: 7 },
        { email: 'amine.chaabani9@gmail.com',     fullName: 'Amine Chaabani',      packIds: [200,201],             xp: 280,  streak: 2 },
        { email: 'rania.mansour10@gmail.com',     fullName: 'Rania Mansour',       packIds: [202,203,204],         xp: 360,  streak: 3 },
        { email: 'sofiane.hamdi11@gmail.com',     fullName: 'Sofiane Hamdi',       packIds: [301,302,303,305],     xp: 890,  streak: 4 },
        { email: 'najla.bouzid12@gmail.com',      fullName: 'Najla Bouzid',        packIds: [301,302,303,305,402], xp: 740,  streak: 6 },
        { email: 'hatem.ferchichi13@gmail.com',   fullName: 'Hatem Ferchichi',     packIds: [301,302],             xp: 180,  streak: 0 },
        { email: 'nadia.trabelsi14@gmail.com',    fullName: 'Nadia Trabelsi',      packIds: [403,404],             xp: 590,  streak: 5 },
        { email: 'walid.amdouni15@gmail.com',     fullName: 'Walid Amdouni',       packIds: [301,302,303,305],     xp: 460,  streak: 2 },
        { email: 'hanen.belhadj16@gmail.com',     fullName: 'Hanen Belhadj',       packIds: [400,402],             xp: 820,  streak: 4 },
        { email: 'karim.mabrouk17@gmail.com',     fullName: 'Karim Mabrouk',       packIds: [301,302,303,305],     xp: 640,  streak: 3 },
        { email: 'dorra.jouini18@gmail.com',      fullName: 'Dorra Jouini',        packIds: [301,302,303,305,400], xp: 1200, streak: 8 },
        { email: 'adem.khaldi19@gmail.com',       fullName: 'Adem Khaldi',         packIds: [100,101],             xp: 230,  streak: 1 },
        { email: 'sarra.benyounes20@gmail.com',   fullName: 'Sarra Ben Younes',    packIds: [301,302,303,305],     xp: 510,  streak: 2 },
        { email: 'hedi.slama21@gmail.com',        fullName: 'Hedi Slama',          packIds: [301,302,303,305,403], xp: 730,  streak: 5 },
        { email: 'olfa.dridi22@gmail.com',        fullName: 'Olfa Dridi',          packIds: [201,202,204],         xp: 340,  streak: 2 },
        { email: 'taher.karray23@gmail.com',      fullName: 'Taher Karray',        packIds: [301,302,303,305],     xp: 580,  streak: 3 },
        { email: 'sihem.nasri24@gmail.com',       fullName: 'Sihem Nasri',         packIds: [400,402],             xp: 490,  streak: 4 },
        { email: 'riadh.gharbi25@gmail.com',      fullName: 'Riadh Gharbi',        packIds: [301,302,303,305],     xp: 420,  streak: 1 },
        { email: 'ameni.chaabani26@gmail.com',    fullName: 'Ameni Chaabani',      packIds: [301,302,303,305,400], xp: 970,  streak: 6 },
        { email: 'malek.belhaj27@gmail.com',      fullName: 'Malek Belhaj',        packIds: [301,302,303,305],     xp: 660,  streak: 3 },
        { email: 'ghofrane.mansour28@gmail.com',  fullName: 'Ghofrane Mansour',    packIds: [102,103],             xp: 200,  streak: 1 },
        { email: 'islem.souissi29@gmail.com',     fullName: 'Islem Souissi',       packIds: [301,302,303,305],     xp: 750,  streak: 4 },
        { email: 'chayma.ferchichi30@gmail.com',  fullName: 'Chayma Ferchichi',    packIds: [301,302,303,305,400], xp: 1050, streak: 7 },
    ];
    const bgStudents: { user: any; packIds: number[]; xp: number; streak: number }[] = [];
    for (const bg of bgDefs) {
        const u = await prisma.user.upsert({
            where: { email: bg.email },
            update: {},
            create: {
                email: bg.email, password: passwordHash, fullName: bg.fullName,
                role: Role.STUDENT, isVerified: true, isPaymentVerified: true,
                avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${bg.email.split('@')[0]}`,
            },
        });
        bgStudents.push({ user: u, packIds: bg.packIds, xp: bg.xp, streak: bg.streak });
    }
    console.log(`  ✓ ${bgStudents.length} étudiants de fond gmail (stats)`);
    console.log(`  📊 Total étudiants: ${6 + 15 + bgStudents.length} comptes étudiants gmail`);

    // ═══════════════════════════════════════════════
    // 4. TRAINER SPECIALIZATIONS
    // ═══════════════════════════════════════════════
    console.log('🎯 Seeding trainer specializations...');
    const specs = [
        { trainerId: trAhmed.id, subject: 'Mathématiques', language: null, languageLevel: null },
        { trainerId: trMehdi.id, subject: 'Physique-Chimie', language: null, languageLevel: null },
        { trainerId: trSalma.id, subject: 'SVT', language: null, languageLevel: null },
        { trainerId: trKarim.id, subject: 'Philosophie', language: null, languageLevel: null },
        { trainerId: trSarah.id, subject: null, language: 'English', languageLevel: LanguageLevel.B2 },
        { trainerId: trLena.id, subject: null, language: 'German', languageLevel: LanguageLevel.B1 },
        { trainerId: trDiego.id, subject: null, language: 'Spanish', languageLevel: LanguageLevel.B1 },
        { trainerId: trMarco.id, subject: null, language: 'Italian', languageLevel: LanguageLevel.B1 },
    ];
    const specMap = new Map<string, any>();
    for (const s of specs) {
        const existing = await prisma.trainerSpecialization.findFirst({
            where: {
                trainerId: s.trainerId,
                subject: s.subject,
                language: s.language,
                languageLevel: s.languageLevel,
            },
        });
        const sp = existing ?? (await prisma.trainerSpecialization.create({ data: s as any }));
        specMap.set(`${s.trainerId}-${s.subject || s.language}`, sp);
    }
    console.log(`  ✓ ${specs.length} spécialisations`);

    // ═══════════════════════════════════════════════
    // 5. GROUPS — Bac SE classes (one per subject pack) + English B2
    // ═══════════════════════════════════════════════
    console.log('👥 Seeding groups...');
    const lvBac = levelMap.get('Bac');
    const lvAngB2 = levelMap.get('English B2');

    async function makeGroup(name: string, levelId: number, packId: number, capacity = 15) {
        return prisma.group.upsert({
            where: { name_levelId_packId: { name, levelId, packId } },
            update: { capacity },
            create: { name, levelId, packId, capacity, isIndividual: false },
        });
    }

    const grpMath = await makeGroup('G1', lvBac.id, 301);
    const grpPC = await makeGroup('G1', lvBac.id, 302);
    const grpSVT = await makeGroup('G1', lvBac.id, 303);
    const grpPhilo = await makeGroup('G1', lvBac.id, 305);
    const grpEng = await makeGroup('G1', lvAngB2.id, 400);
    const grpEng2 = await makeGroup('G2', lvAngB2.id, 400);
    const lvGerB1 = levelMap.get('German B1');
    const lvEspA2 = levelMap.get('Spanish A2');
    const lvItaB1 = levelMap.get('Italian B1');
    const grpGer = await makeGroup('G1', lvGerB1.id, 402);
    const grpGer2 = await makeGroup('G2', lvGerB1.id, 402);
    const grpEsp = await makeGroup('G1', lvEspA2.id, 403);
    const grpIta = await makeGroup('G1', lvItaB1.id, 404);

    // Connect specializations to groups
    await prisma.group.update({ where: { id: grpMath.id }, data: { specializations: { connect: [{ id: specMap.get(`${trAhmed.id}-Mathématiques`).id }] } } });
    await prisma.group.update({ where: { id: grpPC.id }, data: { specializations: { connect: [{ id: specMap.get(`${trMehdi.id}-Physique-Chimie`).id }] } } });
    await prisma.group.update({ where: { id: grpSVT.id }, data: { specializations: { connect: [{ id: specMap.get(`${trSalma.id}-SVT`).id }] } } });
    await prisma.group.update({ where: { id: grpPhilo.id }, data: { specializations: { connect: [{ id: specMap.get(`${trKarim.id}-Philosophie`).id }] } } });
    await prisma.group.update({ where: { id: grpEng.id }, data: { specializations: { connect: [{ id: specMap.get(`${trSarah.id}-English`).id }] } } });
    await prisma.group.update({ where: { id: grpGer.id }, data: { specializations: { connect: [{ id: specMap.get(`${trLena.id}-German`).id }] } } });
    await prisma.group.update({ where: { id: grpEsp.id }, data: { specializations: { connect: [{ id: specMap.get(`${trDiego.id}-Spanish`).id }] } } });
    await prisma.group.update({ where: { id: grpIta.id }, data: { specializations: { connect: [{ id: specMap.get(`${trMarco.id}-Italian`).id }] } } });

    // ── Differentiated student group assignments ──
    // Rayen, Yassine, Mariem: Bac core (Math, PC, SVT, Philo) + English B2
    // Nour: Bac core (Math, PC, SVT, Philo) + German B1 (no English B2)
    // Hamza: Bac core (Math, PC, SVT, Philo) + Spanish A2 (no English B2)
    const allStudents = [rayen, stYassine, stMariem, stNour, stHamza];
    const bacCoreGroups = [grpMath, grpPC, grpSVT, grpPhilo];
    // All 5 students share the 4 Bac core groups
    for (const grp of bacCoreGroups) {
        await prisma.group.update({
            where: { id: grp.id },
            data: {
                students: { connect: allStudents.map(s => ({ id: s.id })) },
                currentCount: allStudents.length,
            },
        });
    }
    // English B2: only Rayen, Yassine, Mariem
    const engStudents = [rayen, stYassine, stMariem];
    await prisma.group.update({
        where: { id: grpEng.id },
        data: {
            students: { connect: engStudents.map(s => ({ id: s.id })) },
            currentCount: engStudents.length,
        },
    });
    // Nour → German B1 group
    await prisma.group.update({
        where: { id: grpGer.id },
        data: {
            students: { connect: [{ id: stNour.id }, { id: stAya.id }] },
            currentCount: 2,
        },
    });
    // Hamza → Spanish A2 group
    await prisma.group.update({
        where: { id: grpEsp.id },
        data: {
            students: { connect: [{ id: stHamza.id }, { id: stAya.id }] },
            currentCount: 2,
        },
    });
    // Aya also in Italian B1 group (solo)
    await prisma.group.update({
        where: { id: grpIta.id },
        data: {
            students: { connect: [{ id: stAya.id }] },
            currentCount: 1,
        },
    });
    console.log('  ✓ 10 groupes (Math, PC, SVT, Philo, English B2 G1+G2, German B1 G1+G2, Spanish A2, Italian B1)');

    // ── New Bac SE gmail students → Bac core groups ──
    const newBacList = [stAdam, stRim, stDonia, stLina, stSamiG, stKhalil, stInesM, stAnis];
    for (const grp of [grpMath, grpPC, grpSVT, grpPhilo]) {
        await prisma.group.update({
            where: { id: grp.id },
            data: { students: { connect: newBacList.map(s => ({ id: s.id })) } },
        });
    }
    // Language groups — NOTE: standalone language packs use language-level groups
    // (e.g. grpEng.levelId = lvAngB2.id, NOT lvBac.id — this is the key structural difference)
    await prisma.group.update({ where: { id: grpEng.id }, data: { students: { connect: [{ id: stAdam.id }, { id: stRim.id }, { id: stDonia.id }, { id: stJames.id }] } } });
    await prisma.group.update({ where: { id: grpGer.id }, data: { students: { connect: [{ id: stLina.id }, { id: stJames.id }] } } });
    await prisma.group.update({ where: { id: grpEsp.id }, data: { students: { connect: [{ id: stSamiG.id }, { id: stSofia.id }] } } });
    await prisma.group.update({ where: { id: grpIta.id }, data: { students: { connect: [{ id: stKhalil.id }, { id: stSofia.id }] } } });

    console.log('  ✓ Nouveaux étudiants Bac SE + Langues connectés à leurs groupes');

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

    // ── Collège gmail students — school-year level groups (NOT language levels) ──
    await prisma.group.update({ where: { id: grpColArabe.id }, data: { students: { connect: [{ id: stLeila.id }] } } });
    await prisma.group.update({ where: { id: grpColMath.id },  data: { students: { connect: [{ id: stLeila.id }] } } });
    await prisma.group.update({ where: { id: grpColPC.id },    data: { students: { connect: [{ id: stMehdiN.id }] } } });
    await prisma.group.update({ where: { id: grpColSVT.id },   data: { students: { connect: [{ id: stMehdiN.id }] } } });
    await prisma.group.update({ where: { id: grpColFr.id },    data: { students: { connect: [{ id: stMehdiN.id }] } } });
    // grpColAng uses lv9eme (school year) — Collège English is curriculum-based, NOT standalone language pack
    await prisma.group.update({ where: { id: grpColAng.id },   data: { students: { connect: [{ id: stSaraDridi.id }] } } });
    // ── Primaire gmail students ──
    await prisma.group.update({ where: { id: grpPrimArabe.id }, data: { students: { connect: [{ id: stFatma.id }] } } });
    await prisma.group.update({ where: { id: grpPrimMath.id },  data: { students: { connect: [{ id: stFatma.id }] } } });
    await prisma.group.update({ where: { id: grpPrimFr.id },    data: { students: { connect: [{ id: stOmar.id }] } } });
    await prisma.group.update({ where: { id: grpPrimSci.id },   data: { students: { connect: [{ id: stOmar.id }] } } });
    console.log('  ✓ Étudiants Collège + Primaire connectés à leurs groupes');

    // Set each student's selected level
    await prisma.user.update({ where: { id: rayen.id }, data: { selectedLevelId: lvBac.id } });
    await prisma.user.update({ where: { id: stYassine.id }, data: { selectedLevelId: lvBac.id } });
    await prisma.user.update({ where: { id: stMariem.id }, data: { selectedLevelId: lvBac.id } });
    await prisma.user.update({ where: { id: stNour.id }, data: { selectedLevelId: lvBac.id } });
    await prisma.user.update({ where: { id: stHamza.id }, data: { selectedLevelId: lvBac.id } });
    await prisma.user.update({ where: { id: stAya.id }, data: { selectedLevelId: lv9eme.id } });
    // New Bac SE gmail students → school-year level (Bac)
    for (const stu of [stAdam, stRim, stDonia, stLina, stSamiG, stKhalil, stInesM, stAnis]) {
        await prisma.user.update({ where: { id: stu.id }, data: { selectedLevelId: lvBac.id } });
    }
    // New Collège gmail students → their school year
    await prisma.user.update({ where: { id: stLeila.id },    data: { selectedLevelId: lv7eme.id } });
    await prisma.user.update({ where: { id: stMehdiN.id },   data: { selectedLevelId: lv8eme.id } });
    await prisma.user.update({ where: { id: stSaraDridi.id }, data: { selectedLevelId: lv9eme.id } });
    // New Primaire gmail students
    await prisma.user.update({ where: { id: stFatma.id }, data: { selectedLevelId: lv4prim.id } });
    await prisma.user.update({ where: { id: stOmar.id },  data: { selectedLevelId: lv5prim.id } });
    // Language-only gmail students → their PRIMARY language level (key difference from academic)
    await prisma.user.update({ where: { id: stSofia.id }, data: { selectedLevelId: lvEspA2.id } });
    await prisma.user.update({ where: { id: stJames.id }, data: { selectedLevelId: lvAngB2.id } });

    // ═══════════════════════════════════════════════
    // 6. USER SUBSCRIPTIONS — Rayen has 5 active packs
    // ═══════════════════════════════════════════════
    console.log('💳 Seeding subscriptions...');
    const subs: { userId: number; packId: number; type: string; price: number; status: string }[] = [];

    // Rayen: Bac core + English B2
    for (const packId of [301, 302, 303, 305, 400]) {
        subs.push({ userId: rayen.id, packId, type: 'GROUP', price: packId === 303 ? 170 : (packId === 301 || packId === 302 ? 180 : 150), status: 'ACTIVE' });
    }
    // Yassine: Bac core + English B2 (same as Rayen)
    for (const packId of [301, 302, 303, 305, 400]) {
        subs.push({ userId: stYassine.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }
    // Mariem: Bac core + English B2 (same as Rayen)
    for (const packId of [301, 302, 303, 305, 400]) {
        subs.push({ userId: stMariem.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }
    // Nour: Bac core + German B1 (NO English B2)
    for (const packId of [301, 302, 303, 305, 402]) {
        subs.push({ userId: stNour.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }
    // Hamza: Bac core + Spanish A2 (NO English B2)
    for (const packId of [301, 302, 303, 305, 403]) {
        subs.push({ userId: stHamza.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }
    // Aya: language packs (Anglais, Allemand, Espagnol, Italien) + Collège packs
    const ayaPackIds = [400, 402, 403, 404, 201, 205];
    for (const packId of ayaPackIds) {
        subs.push({ userId: stAya.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }

    // New Bac SE gmail students
    for (const packId of [301, 302, 303, 305, 400]) {
        subs.push({ userId: stAdam.id,  packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
        subs.push({ userId: stRim.id,   packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
        subs.push({ userId: stDonia.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }
    for (const packId of [301, 302, 303, 305, 402]) subs.push({ userId: stLina.id,   packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    for (const packId of [301, 302, 303, 305, 403]) subs.push({ userId: stSamiG.id,  packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    for (const packId of [301, 302, 303, 305, 404]) subs.push({ userId: stKhalil.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    for (const packId of [301, 302, 303, 305])      subs.push({ userId: stInesM.id,  packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    for (const packId of [301, 302, 303, 305])      subs.push({ userId: stAnis.id,   packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    // New Collège gmail students
    for (const packId of [200, 201])      subs.push({ userId: stLeila.id,    packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    for (const packId of [202, 203, 204]) subs.push({ userId: stMehdiN.id,   packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    subs.push({ userId: stSaraDridi.id, packId: 205, type: 'GROUP', price: 150, status: 'ACTIVE' });
    // New Primaire gmail students
    for (const packId of [100, 101]) subs.push({ userId: stFatma.id, packId, type: 'GROUP', price: 120, status: 'ACTIVE' });
    for (const packId of [102, 103]) subs.push({ userId: stOmar.id,  packId, type: 'GROUP', price: 120, status: 'ACTIVE' });
    // Language-only gmail students (standalone packs → language-level groups)
    for (const packId of [403, 404]) subs.push({ userId: stSofia.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    for (const packId of [400, 402]) subs.push({ userId: stJames.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    // Background gmail students
    for (const bg of bgStudents) {
        for (const packId of bg.packIds) subs.push({ userId: bg.user.id, packId, type: 'GROUP', price: 150, status: 'ACTIVE' });
    }

    for (const sub of subs) {
        await prisma.userSubscription.create({ data: { ...sub, type: sub.type as any, paymentMethod: 'BANK_TRANSFER' } });
    }
    console.log(`  ✓ ${subs.length} abonnements`);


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
                        {
                            title: "Définition d'une suite numérique", type: LessonType.TEXT, order: 1,
                            content: "Une suite numérique (u_n) est une fonction définie sur N (ou une partie de N) à valeurs dans R. Le nombre u_n est appelé terme général de la suite. On distingue deux modes principaux de définition : (1) la définition explicite où u_n = f(n) avec f une fonction connue ; par exemple u_n = 2n+3 donne u_0=3, u_1=5, u_2=7. (2) la définition par récurrence où l'on donne u_0 (ou u_1) et une relation u_(n+1) = g(u_n) ; par exemple u_0=1 et u_(n+1)=u_n+2 donne 1, 3, 5, 7, ... Au programme du Bac SE tunisien : monotonie (u_(n+1)-u_n positif ou négatif), majoration/minoration, et convergence. Exemple concret : la suite (u_n) définie par u_n = 1/n pour n>=1 est strictement décroissante et converge vers 0 quand n tend vers l'infini."
                        },
                        {
                            title: 'Vidéo : Suites arithmétiques expliquées', type: LessonType.VIDEO, order: 2,
                            url: 'https://www.youtube.com/embed/tdSF1OUOOvE',
                            content: "Une suite (u_n) est arithmétique de raison r si u_(n+1) = u_n + r pour tout n. Formule explicite : u_n = u_0 + n*r. Somme : S_n = (n+1)(u_0+u_n)/2."
                        },
                        {
                            title: 'Fiche PDF — Suites géométriques', type: LessonType.PDF, order: 3,
                            url: 'https://www.devoir.tn/pluginfile.php/45123/mod_resource/content/1/suites-geometriques-bac.pdf',
                            content: "Une suite (v_n) est géométrique de raison q si v_(n+1) = q*v_n. Formule : v_n = v_0*q^n. Somme : S_n = v_0*(1-q^(n+1))/(1-q) si q different de 1."
                        },
                    ],
                },
                {
                    title: 'Module 2 — Limites et convergence', order: 2,
                    lessons: [
                        {
                            title: 'Notion de limite — cas finis et infinis', type: LessonType.TEXT, order: 1,
                            content: "Limite finie : on dit que (u_n) converge vers L dans R si pour tout epsilon > 0, il existe un rang N tel que pour tout n >= N, |u_n - L| < epsilon. Notation : lim u_n = L. Limite infinie : (u_n) tend vers +infini si pour tout A > 0, il existe N tel que n >= N implique u_n > A. Exemples du Bac TN : lim (1/n) = 0 ; lim n^2 = +infini ; lim (1+1/n)^n = e ~ 2.718. Théorème d'encadrement (gendarmes) : si v_n <= u_n <= w_n et lim v_n = lim w_n = L, alors lim u_n = L."
                        },
                        {
                            title: 'Vidéo — Opérations sur les limites', type: LessonType.VIDEO, order: 2,
                            url: 'https://www.youtube.com/embed/QFGfQGmqM0o',
                            content: "Théorèmes : lim(u_n+v_n) = lim u_n + lim v_n (sauf formes indéterminées infini-infini). Quotient, produit, formes indéterminées 0/0, infini/infini."
                        },
                        {
                            title: 'Schéma : Tableau des formes indéterminées', type: LessonType.IMAGE, order: 3,
                            url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80',
                            content: "Les 4 formes indéterminées classiques : infini-infini, 0*infini, 0/0, infini/infini. Stratégie : factoriser le terme dominant."
                        },
                    ],
                },
                {
                    title: 'Module 3 — Suites particulières (Bac)', order: 3,
                    lessons: [
                        {
                            title: 'Suites récurrentes et points fixes', type: LessonType.TEXT, order: 1,
                            content: "Une suite définie par u_(n+1)=f(u_n) converge éventuellement vers un point fixe L vérifiant f(L)=L. Méthode du Bac TN : (1) montrer que f est continue, (2) montrer (u_n) bornée, (3) montrer (u_n) monotone, (4) en déduire convergence par théorème de la limite monotone, (5) trouver L en résolvant f(L)=L. Exemple Bac 2023 : u_0=2, u_(n+1)=racine(u_n+6). Point fixe : L = racine(L+6) donne L^2-L-6=0 donne L=3."
                        },
                        {
                            title: 'Exercice corrigé — Sujet Bac 2023', type: LessonType.PDF, order: 2,
                            url: 'https://www.devoir.tn/pluginfile.php/45200/mod_resource/content/1/bac-math-2023.pdf',
                            content: "Sujet officiel du Bac SE Tunisien session 2023. Exercice 3 : étude d'une suite récurrente. Barème et corrigé détaillé."
                        },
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
                        {
                            title: 'Vecteur position, vitesse, accélération', type: LessonType.TEXT, order: 1,
                            content: "Le mouvement d'un point M est décrit dans un repère (O,i,j,k). Vecteur position : OM = x*i + y*j + z*k. Vecteur vitesse : v = dOM/dt = (dx/dt)i + (dy/dt)j + (dz/dt)k. Vecteur accélération : a = dv/dt. Exemple Bac TN : un mobile a x(t)=3t^2-2t+1. Alors v(t)=6t-2 et a(t)=6 m/s^2 (mouvement uniformément accéléré). Cas particulier : MRU (mouvement rectiligne uniforme) si v=constante ; MRUV si a=constante."
                        },
                        {
                            title: 'Vidéo — Lois de Newton illustrées', type: LessonType.VIDEO, order: 2,
                            url: 'https://www.youtube.com/embed/kKKM8Y-u7ds',
                            content: "1ere loi (inertie), 2eme loi (somme F = m*a), 3eme loi (action-réaction). Applications au Bac."
                        },
                        {
                            title: 'Fiche TP — Étude du mouvement parabolique', type: LessonType.PDF, order: 3,
                            url: 'https://www.devoir.tn/pluginfile.php/45301/mod_resource/content/1/tp-parabolique.pdf',
                            content: "TP officiel : projectile lancé avec v0 et angle alpha. Équations horaires, portée maximale, flèche."
                        },
                    ],
                },
                {
                    title: 'Module 2 — Dynamique', order: 2,
                    lessons: [
                        {
                            title: 'Application des lois de Newton', type: LessonType.TEXT, order: 1,
                            content: "Méthode systématique au Bac TN : (1) Définir le système étudié, (2) Choisir un référentiel galiléen, (3) Faire le bilan des forces extérieures (poids P=mg, réaction R, tension T, frottement f, etc.), (4) Appliquer la 2eme loi : somme F = m*a, (5) Projeter sur les axes et résoudre. Exemple : un solide de masse m=2 kg sur un plan incliné d'angle alpha=30 deg sans frottement. Accélération : a = g*sin(alpha) = 9.81*0.5 = 4.9 m/s^2."
                        },
                        {
                            title: 'Schéma — Diagramme des forces', type: LessonType.IMAGE, order: 2,
                            url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80',
                            content: "Représentation vectorielle des forces sur un solide en mouvement."
                        },
                        {
                            title: 'Sujet Bac 2024 — Mécanique', type: LessonType.PDF, order: 3,
                            url: 'https://www.devoir.tn/pluginfile.php/45302/mod_resource/content/1/bac-pc-2024.pdf',
                            content: "Sujet officiel session principale 2024. Exercice 2 : pendule simple. Barème 9 points."
                        },
                    ],
                },
                {
                    title: 'Module 3 — Oscillateur harmonique', order: 3,
                    lessons: [
                        {
                            title: 'Pendule élastique horizontal', type: LessonType.TEXT, order: 1,
                            content: "Équation différentielle : x_doubledot + omega0^2 * x = 0, avec omega0 = racine(k/m). Solution : x(t) = X_m * cos(omega0*t + phi). Période propre : T0 = 2*pi*racine(m/k). Énergie mécanique conservative : E_m = (1/2)*m*v^2 + (1/2)*k*x^2 = (1/2)*k*X_m^2 = constante. Application Bac : un ressort de raideur k=40 N/m avec masse m=100 g donne T0 = 2*pi*racine(0.1/40) ~ 0.314 s."
                        },
                        {
                            title: 'Vidéo — Oscillations mécaniques', type: LessonType.VIDEO, order: 2,
                            url: 'https://www.youtube.com/embed/9fT9LB_PqUk',
                            content: "Démonstration expérimentale : ressort, pendule, oscillations amorties."
                        },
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
                        {
                            title: 'Première et deuxième loi de Mendel', type: LessonType.TEXT, order: 1,
                            content: "Première loi (uniformité de la F1) : le croisement de deux parents de race pure différant par un caractère donne une F1 homogène. Deuxième loi (ségrégation indépendante) : en F2, on obtient une ségrégation des caractères selon des proportions précises (3/4 dominant, 1/4 récessif pour un gène ; 9/3/3/1 pour deux gènes indépendants). Exemple Bac TN : croisement pois jaunes lisses (JJLL) x pois verts ridés (jjll). F1 : 100% jaunes lisses (JjLl). F2 : 9/16 J-L-, 3/16 J-ll, 3/16 jjL-, 1/16 jjll. Vérifier l'indépendance par le test de chi-carré."
                        },
                        {
                            title: 'Schéma — Échiquier de croisement', type: LessonType.IMAGE, order: 2,
                            url: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=800&q=80',
                            content: "Échiquier de Punnett montrant les proportions phénotypiques en F2."
                        },
                        {
                            title: 'Vidéo — Mendel et les pois', type: LessonType.VIDEO, order: 3,
                            url: 'https://www.youtube.com/embed/Mehz7tCxjSE',
                            content: "Histoire des expériences de Mendel et démonstration moderne."
                        },
                    ],
                },
                {
                    title: 'Module 2 — Brassage chromosomique', order: 2,
                    lessons: [
                        {
                            title: 'Méiose et brassage', type: LessonType.TEXT, order: 1,
                            content: "La méiose est une division cellulaire qui produit 4 cellules haploides à partir d'une cellule diploide. Elle comprend 2 divisions successives. Le brassage interchromosomique se produit en métaphase I (orientation aléatoire des paires de chromosomes homologues) et donne 2^n combinaisons (n=23 chez l'humain, soit ~8 millions). Le brassage intrachromosomique se fait par crossing-over en prophase I, créant des chromatides recombinées. Au Bac TN : savoir interpréter un test-cross et calculer la distance génétique en centimorgans (cM = % recombinants)."
                        },
                        {
                            title: 'Cours PDF — Brassage et recombinaison', type: LessonType.PDF, order: 2,
                            url: 'https://www.devoir.tn/pluginfile.php/45401/mod_resource/content/1/brassage-bac.pdf',
                            content: "Cours complet sur le brassage avec exercices type Bac."
                        },
                    ],
                },
                {
                    title: 'Module 3 — Génétique humaine', order: 3,
                    lessons: [
                        {
                            title: 'Hérédité liée au sexe', type: LessonType.TEXT, order: 1,
                            content: "Les gènes portés par X (gonosome) ont une hérédité particulière. Exemples au Bac TN : daltonisme et hémophilie (récessifs liés à X). Une mère vectrice (Xa X) et un père sain (XY) donnent : filles 1/2 vectrices 1/2 saines ; garçons 1/2 atteints 1/2 sains. Construire et interpréter un arbre généalogique : transmission père-fils impossible pour gènes liés à X, sauts de générations possibles."
                        },
                        {
                            title: 'Vidéo — Structure de l\'ADN', type: LessonType.VIDEO, order: 2,
                            url: 'https://www.youtube.com/embed/zwibgNGe4aY',
                            content: "Animation 3D de la double hélice et de la réplication."
                        },
                    ],
                },
            ],
        },
        // ===== 4. PHILOSOPHIE — Conscience =====
        {
            title: 'La Conscience et l\'Inconscient',
            description: 'Cours de philosophie pour le Bac SE : étude de la conscience cartésienne, découverte freudienne de l\'inconscient, et méthodologie de la dissertation philosophique.',
            thumbnailUrl: 'https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14?w=800&q=80',
            authorId: trKarim.id, subject: 'Philosophie', type: CourseType.CLASS,
            packId: 305, groupId: grpPhilo.id, levelId: lvBac.id,
            modules: [
                {
                    title: 'Module 1 — La conscience selon Descartes', order: 1,
                    lessons: [
                        {
                            title: 'Le cogito cartésien', type: LessonType.TEXT, order: 1,
                            content: "Descartes (1596-1650), dans les Méditations métaphysiques, cherche une vérité indubitable. Le doute hyperbolique conduit au cogito : « Je pense, donc je suis » (Cogito ergo sum). C'est la première certitude : je ne peux pas douter que je doute. La conscience est ainsi définie comme présence à soi : la pensée se saisit immédiatement elle-même. Toute pensée est conscience. Conséquence : l'âme est mieux connue que le corps. Cette philosophie de la conscience comme transparence sera contestée par Freud au XXe siècle."
                        },
                        {
                            title: 'Dissertation type — Sujet 2022', type: LessonType.PDF, order: 2,
                            url: 'https://www.devoir.tn/pluginfile.php/45501/mod_resource/content/1/philo-bac-2022.pdf',
                            content: "Sujet : « La conscience suffit-elle à se connaître soi-même ? » Plan détaillé et corrigé du jury."
                        },
                    ],
                },
                {
                    title: 'Module 2 — Freud et l\'inconscient', order: 2,
                    lessons: [
                        {
                            title: 'L\'hypothèse de l\'inconscient', type: LessonType.TEXT, order: 1,
                            content: "Freud (1856-1939) renverse la thèse cartésienne : la conscience n'est que la partie émergée de l'iceberg psychique. L'inconscient désigne l'ensemble des contenus psychiques (désirs, souvenirs refoulés, traumatismes) inaccessibles à la conscience mais agissants. Trois preuves de l'inconscient : (1) actes manqués (lapsus, oublis), (2) rêves (réalisation déguisée du désir), (3) symptômes névrotiques. Topique : Ça (pulsions), Moi (réalité), Surmoi (interdits moraux). Critique de Sartre : l'inconscient est une « mauvaise foi » qui dédouane l'individu de sa responsabilité."
                        },
                        {
                            title: 'Vidéo — Freud expliqué', type: LessonType.VIDEO, order: 2,
                            url: 'https://www.youtube.com/embed/bMAfjwxnL00',
                            content: "Présentation pédagogique de la psychanalyse freudienne."
                        },
                    ],
                },
                {
                    title: 'Module 3 — Méthodologie dissertation', order: 3,
                    lessons: [
                        {
                            title: 'Comment réussir sa dissertation au Bac', type: LessonType.TEXT, order: 1,
                            content: "Étapes essentielles : (1) Analyser le sujet (mots-clés, présupposés, problème). (2) Problématiser : transformer la question en problème philosophique avec tension. (3) Élaborer un plan dialectique : Thèse / Antithèse / Synthèse. (4) Introduction : amorce, énoncé du sujet, problématique, annonce du plan. (5) Développement : 3 parties, chacune avec argument, exemple, transition. (6) Conclusion : bilan, réponse, ouverture. Au Bac TN : 4h pour rédiger, soigner la calligraphie et la grammaire (-2 points pour fautes graves)."
                        },
                        {
                            title: 'Plan type — Schéma', type: LessonType.IMAGE, order: 2,
                            url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
                            content: "Carte mentale du plan dialectique en philosophie."
                        },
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
                        {
                            title: 'Strategies for the Bac reading section', type: LessonType.TEXT, order: 1,
                            content: "The Tunisian Bac English exam has 3 reading texts (~250 words each) followed by comprehension questions, vocabulary, and reference questions. Strategies: (1) Skim first to grasp the main idea (1 minute per text). (2) Underline transition words (however, moreover, therefore) to map argument flow. (3) For 'true/false/justify' questions, copy the exact line from the text. (4) For pronoun reference (e.g., 'What does THEY in line 7 refer to?'), check the previous noun phrase. (5) Manage time: 30 minutes total for reading section. Common Bac themes: technology and society, climate change, education in Tunisia, immigration."
                        },
                        {
                            title: 'Sample Bac paper 2024', type: LessonType.PDF, order: 2,
                            url: 'https://www.devoir.tn/pluginfile.php/45601/mod_resource/content/1/english-bac-2024.pdf',
                            content: "Official 2024 Bac English exam paper with answer key."
                        },
                    ],
                },
                {
                    title: 'Module 2 — Writing essays', order: 2,
                    lessons: [
                        {
                            title: 'Structuring a 200-word essay', type: LessonType.TEXT, order: 1,
                            content: "The Bac writing task requires a 200-250 word essay or letter. Standard 4-paragraph structure: (1) Introduction (~30 words): hook + thesis statement. (2) Body paragraph 1 (~70 words): topic sentence + 2 supporting examples. (3) Body paragraph 2 (~70 words): contrasting viewpoint or second argument. (4) Conclusion (~30 words): restate thesis + final thought. Use linking words: firstly, in addition, on the other hand, in conclusion. Vary sentence structure. Avoid French interferences (e.g., 'I am agree' should be 'I agree')."
                        },
                        {
                            title: 'Essay structure diagram', type: LessonType.IMAGE, order: 2,
                            url: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?w=800&q=80',
                            content: "Visual blueprint of a high-scoring Bac English essay."
                        },
                    ],
                },
                {
                    title: 'Module 3 — Listening practice', order: 3,
                    lessons: [
                        {
                            title: 'Bac listening — sample audio', type: LessonType.VIDEO, order: 1,
                            url: 'https://www.youtube.com/embed/AhEDpbIaeAk',
                            content: "Practice listening exercise with Tunisian Bac-style questions."
                        },
                    ],
                },
            ],
        },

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
                        { title: 'Texte : Le marché de la médina', type: LessonType.TEXT, order: 1, content: `Le marché de la médina est un lieu animé où les vendeurs proposent leurs marchandises : épices, tapis, poteries et bijoux artisanaux. C'est un héritage culturel tunisien vivant transmis de père en fils depuis des siècles. Le texte décrit les odeurs, les couleurs et les bruits caractéristiques de ce lieu traditionnel.` },
                        { title: 'Vidéo — Poésie arabe moderne', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/4n6E-3gGwMQ' },
                    ],
                },
                {
                    title: 'Module 2 — Grammaire arabe', order: 2,
                    lessons: [
                        { title: 'Les pronoms relatifs en arabe', type: LessonType.TEXT, order: 1, content: `Les pronoms relatifs en arabe classique (qui, que, dont) servent à relier deux propositions. Exemples : "الولد الذي نجح" (l'enfant qui a réussi), "الكتاب الذي قرأته" (le livre que j'ai lu). Attention à la concordance des temps et à l'accord en genre et nombre.` },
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
                        { title: 'Définition et représentation graphique', type: LessonType.TEXT, order: 1, content: `Une fonction linéaire est de la forme f(x) = ax. Sa représentation graphique est une droite passant par l'origine. Le coefficient a est la pente (tangente de l'angle avec l'axe des abscisses). Exemple : f(x)=2x donne une droite passant par (0,0) et (1,2). Signe de a : si a>0 la fonction est croissante, si a<0 elle est décroissante.` },
                        { title: 'Vidéo — Fonctions affines', type: LessonType.VIDEO, order: 2, url: 'https://www.youtube.com/embed/8B2Qx5i6c2g' },
                        { title: 'Exercices PDF', type: LessonType.PDF, order: 3, url: 'https://www.devoir.tn/pluginfile.php/50002/mod_resource/content/1/math-college-fonctions.pdf' },
                    ],
                },
                {
                    title: 'Module 2 — Théorème de Pythagore', order: 2,
                    lessons: [
                        { title: 'Pythagore et sa réciproque', type: LessonType.TEXT, order: 1, content: `Théorème de Pythagore : dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés. Formule : BC² = AB² + AC². Réciproque : si BC² = AB² + AC² alors le triangle est rectangle en A. Contraposée : si BC² ≠ AB² + AC² alors le triangle n'est pas rectangle.` },
                        { title: 'Schéma — Applications', type: LessonType.IMAGE, order: 2, url: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&q=80' },
                    ],
                },
            ],
        },
        // ═════ Collège Physique-Chimie ═════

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
                        { title: 'Le résumé et la problématique', type: LessonType.TEXT, order: 1, content: `L'analyse d'un texte littéraire commence par la lecture attentive. Identifier : le genre (poésie, théâtre, prose), le narrateur, les personnages, le cadre spatio-temporel, et le thème principal. La problématique doit interroger le texte sans le résumer. Exemple : « Comment l'auteur dénonce-t-il les inégalités sociales à travers le personnage de Jean ? »` },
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
                        { title: 'Present simple and routines', type: LessonType.TEXT, order: 1, content: `The present simple is used for habits and routines. Structure : subject + base verb (+s for he/she/it). Examples : I wake up at 7am. She goes to school by bus. Signal words : always, usually, sometimes, never. Daily routine vocabulary : wake up, brush teeth, have breakfast, go to school, do homework, watch TV, go to bed.` },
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
                        { title: 'Les lettres de l\'alphabet arabe', type: LessonType.TEXT, order: 1, content: `L'alphabet arabe compte 28 lettres. Chaque lettre peut avoir 4 formes selon sa position dans le mot : isolée, initiale, médiane et finale. Les voyelles (harakat) : fatha (a), damma (ou), kasra (i). Exercice : lire et écrire des mots simples de 3 lettres.` },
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
                        { title: 'Addition et soustraction', type: LessonType.TEXT, order: 1, content: `L'addition combine deux nombres pour obtenir une somme. La soustraction retire un nombre d'un autre pour obtenir une différence. Exemples : 45 + 23 = 68 ; 67 - 29 = 38. Technique de la retenue et de l'emprunt. Vérification : la différence + le nombre soustrait = le nombre de départ.` },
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
    ]
    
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
    console.log(`  ✓ ${courses.length} cours créés (avec modules + leçons)`);

    const cMath = courses[0], cPC = courses[1], cSVT = courses[2], cPhilo = courses[3], cEng = courses[4];

    // ═══════════════════════════════════════════════
    // 8. ENROLLMENTS — Each student enrolled in courses matching their packs
    // ═══════════════════════════════════════════════
    console.log('🎟️  Seeding enrollments...');
    const enrollData: any[] = [];

    // Map each student to the packIds they subscribed to
    const studentPacks: { student: any; packIds: number[] }[] = [
        { student: rayen,      packIds: [301, 302, 303, 305, 400] },
        { student: stYassine,  packIds: [301, 302, 303, 305, 400] },
        { student: stMariem,   packIds: [301, 302, 303, 305, 400] },
        { student: stNour,     packIds: [301, 302, 303, 305, 402] },       // German instead of English
        { student: stHamza,    packIds: [301, 302, 303, 305, 403] },       // Spanish instead of English
        // New Bac SE gmail students
        { student: stAdam,      packIds: [301, 302, 303, 305, 400] },
        { student: stRim,       packIds: [301, 302, 303, 305, 400] },
        { student: stDonia,     packIds: [301, 302, 303, 305, 400] },
        { student: stLina,      packIds: [301, 302, 303, 305, 402] },
        { student: stSamiG,     packIds: [301, 302, 303, 305, 403] },
        { student: stKhalil,    packIds: [301, 302, 303, 305, 404] },
        { student: stInesM,     packIds: [301, 302, 303, 305] },
        { student: stAnis,      packIds: [301, 302, 303, 305] },
        // New Collège gmail students
        { student: stLeila,     packIds: [200, 201] },
        { student: stMehdiN,    packIds: [202, 203, 204] },
        { student: stSaraDridi, packIds: [205] },
        // New Primaire gmail students
        { student: stFatma,     packIds: [100, 101] },
        { student: stOmar,      packIds: [102, 103] },
        // New Language-only gmail students (standalone packs)
        { student: stSofia,     packIds: [403, 404] },
        { student: stJames,     packIds: [400, 402] },
    ];

    for (const { student, packIds } of studentPacks) {
        const studentCourses = courses.filter((c: any) => packIds.includes(c.packId));
        for (const co of studentCourses) {
            enrollData.push({ userId: student.id, courseId: co.id, enrolledAt: daysAgo(45) });
        }
    }

    // Aya enrolled in her language courses + Collège packs she subscribed to
    const ayaCourses = courses.filter((c: any) =>
        [400, 402, 403, 404, 201, 205].includes(c.packId)
    );
    for (const co of ayaCourses) {
        enrollData.push({ userId: stAya.id, courseId: co.id, enrolledAt: daysAgo(30) });
    }
    await prisma.enrollment.createMany({ data: enrollData, skipDuplicates: true });
    console.log(`  ✓ ${enrollData.length} inscriptions`);

    // ═══════════════════════════════════════════════
    // 9. LESSON PROGRESS — Rayen ~75%, others 30-60%
    // ═══════════════════════════════════════════════
    console.log('✅ Seeding lesson progress...');
    function pickRandom<T>(arr: T[], ratio: number): T[] {
        const n = Math.floor(arr.length * ratio);
        const shuffled = [...arr].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, n);
    }
    const progressData: any[] = [];

    // Helper: get lessons only for the courses a student is enrolled in
    function getLessonsForPacks(packIds: number[]) {
        return courses
            .filter((c: any) => packIds.includes(c.packId))
            .flatMap((c: any) => c.modules.flatMap((m: any) => m.lessons));
    }

    // Rayen: 75% of HIS lessons
    const rayenLessons = getLessonsForPacks([301, 302, 303, 305, 400]);
    for (const l of pickRandom(rayenLessons, 0.75)) {
        progressData.push({ userId: rayen.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
    }
    // Yassine: 55% (same packs as Rayen)
    for (const l of pickRandom(rayenLessons, 0.55)) {
        progressData.push({ userId: stYassine.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
    }
    // Mariem: 50% (same packs as Rayen)
    for (const l of pickRandom(rayenLessons, 0.5)) {
        progressData.push({ userId: stMariem.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
    }
    // Nour: 40% (Bac core + German)
    const nourLessons = getLessonsForPacks([301, 302, 303, 305, 402]);
    for (const l of pickRandom(nourLessons, 0.4)) {
        progressData.push({ userId: stNour.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
    }
    // Hamza: 30% (Bac core + Spanish)
    const hamzaLessons = getLessonsForPacks([301, 302, 303, 305, 403]);
    for (const l of pickRandom(hamzaLessons, 0.3)) {
        progressData.push({ userId: stHamza.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 30)) });
    }
    // Aya: 60% progress on her courses
    const ayaLessons = ayaCourses.flatMap((c: any) => c.modules.flatMap((m: any) => m.lessons));
    for (const l of pickRandom(ayaLessons, 0.6)) {
        progressData.push({ userId: stAya.id, lessonId: l.id, completedAt: daysAgo(Math.floor(Math.random() * 20)) });
    }

    // New detailed gmail students progress
    const rnd = () => Math.floor(Math.random() * 25) + 1;
    const adamLessons = getLessonsForPacks([301, 302, 303, 305, 400]);
    for (const l of pickRandom(adamLessons,  0.65)) progressData.push({ userId: stAdam.id,      lessonId: l.id, completedAt: daysAgo(rnd()) });
    for (const l of pickRandom(adamLessons,  0.55)) progressData.push({ userId: stRim.id,        lessonId: l.id, completedAt: daysAgo(rnd()) });
    for (const l of pickRandom(adamLessons,  0.50)) progressData.push({ userId: stDonia.id,      lessonId: l.id, completedAt: daysAgo(rnd()) });
    const linaLessons  = getLessonsForPacks([301, 302, 303, 305, 402]);
    for (const l of pickRandom(linaLessons,  0.45)) progressData.push({ userId: stLina.id,       lessonId: l.id, completedAt: daysAgo(rnd()) });
    const samiLessons  = getLessonsForPacks([301, 302, 303, 305, 403]);
    for (const l of pickRandom(samiLessons,  0.40)) progressData.push({ userId: stSamiG.id,      lessonId: l.id, completedAt: daysAgo(rnd()) });
    const khalilLessons = getLessonsForPacks([301, 302, 303, 305, 404]);
    for (const l of pickRandom(khalilLessons, 0.35)) progressData.push({ userId: stKhalil.id,    lessonId: l.id, completedAt: daysAgo(rnd()) });
    const bacCore = getLessonsForPacks([301, 302, 303, 305]);
    for (const l of pickRandom(bacCore,       0.30)) progressData.push({ userId: stInesM.id,     lessonId: l.id, completedAt: daysAgo(rnd()) });
    for (const l of pickRandom(bacCore,       0.25)) progressData.push({ userId: stAnis.id,      lessonId: l.id, completedAt: daysAgo(rnd()) });
    const leilaL  = getLessonsForPacks([200, 201]);
    for (const l of pickRandom(leilaL,        0.55)) progressData.push({ userId: stLeila.id,     lessonId: l.id, completedAt: daysAgo(rnd()) });
    const mehdiNL = getLessonsForPacks([202, 203, 204]);
    for (const l of pickRandom(mehdiNL,       0.40)) progressData.push({ userId: stMehdiN.id,    lessonId: l.id, completedAt: daysAgo(rnd()) });
    const saraL   = getLessonsForPacks([205]);
    for (const l of pickRandom(saraL,         0.45)) progressData.push({ userId: stSaraDridi.id, lessonId: l.id, completedAt: daysAgo(rnd()) });
    const fatmaL  = getLessonsForPacks([100, 101]);
    for (const l of pickRandom(fatmaL,        0.50)) progressData.push({ userId: stFatma.id,     lessonId: l.id, completedAt: daysAgo(rnd()) });
    const omarL   = getLessonsForPacks([102, 103]);
    for (const l of pickRandom(omarL,         0.35)) progressData.push({ userId: stOmar.id,      lessonId: l.id, completedAt: daysAgo(rnd()) });
    const sofiaL  = getLessonsForPacks([403, 404]);
    for (const l of pickRandom(sofiaL,        0.50)) progressData.push({ userId: stSofia.id,     lessonId: l.id, completedAt: daysAgo(rnd()) });
    const jamesL  = getLessonsForPacks([400, 402]);
    for (const l of pickRandom(jamesL,        0.60)) progressData.push({ userId: stJames.id,     lessonId: l.id, completedAt: daysAgo(rnd()) });

    await prisma.lessonProgress.createMany({ data: progressData, skipDuplicates: true });
    console.log(`  ✓ ${progressData.length} progressions de leçons`);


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
        { q: 'La suite (u_n) définie par u_n = 2n+1 est :', opts: ['Arithmétique de raison 2', 'Géométrique de raison 2', 'Constante', 'Ni l\'une ni l\'autre'], correct: 0 },
        { q: 'lim (1/n) quand n tend vers +infini =', opts: ['0', '1', '+infini', 'N\'existe pas'], correct: 0 },
        { q: 'Une suite géométrique de raison q converge si et seulement si :', opts: ['q > 1', '|q| < 1', 'q = 1', 'q est positif'], correct: 1 },
        { q: 'La suite u_n = (-1)^n :', opts: ['Converge vers 0', 'Converge vers 1', 'Diverge sans limite', 'Tend vers +infini'], correct: 2 },
        { q: 'Si u_(n+1) = f(u_n) converge vers L, alors L vérifie :', opts: ['f(L) = 0', 'f(L) = L', 'L = 0', 'f\'(L) = 1'], correct: 1 },
    ];
    const mathExamQ: QDef[] = [
        { q: 'Soit u_n = 3n - 5. Calculer u_10.', opts: ['25', '30', '20', '15'], correct: 0 },
        { q: 'La somme S = 1+2+3+...+100 vaut :', opts: ['5000', '5050', '4950', '10100'], correct: 1 },
        { q: 'lim (n^2 + 3n) / (2n^2 - 1) quand n tend vers +infini :', opts: ['0', '1/2', '+infini', '3'], correct: 1 },
        { q: 'Une suite croissante et majorée est :', opts: ['Convergente', 'Divergente', 'Constante', 'On ne peut rien dire'], correct: 0 },
        { q: 'Si lim u_n = 2 et lim v_n = 3, alors lim (u_n * v_n) =', opts: ['5', '6', '0', 'Indéterminé'], correct: 1 },
        { q: 'La suite u_n = n*sin(1/n) tend vers :', opts: ['0', '1', '+infini', 'N\'existe pas'], correct: 1 },
        { q: 'Pour une suite géométrique de raison q=1/2 et u_0=8 : u_3 =', opts: ['1', '2', '4', '0.5'], correct: 0 },
        { q: 'Le théorème des gendarmes s\'applique pour montrer :', opts: ['La monotonie', 'La convergence par encadrement', 'La divergence', 'L\'unicité'], correct: 1 },
    ];

    const pcCourseQ: QDef[] = [
        { q: 'L\'unité SI de l\'accélération est :', opts: ['m/s', 'm/s^2', 'kg.m/s', 'N'], correct: 1 },
        { q: 'La 2eme loi de Newton s\'écrit :', opts: ['F = m*v', 'F = m*a', 'F = m*g', 'F = E_c'], correct: 1 },
        { q: 'La période d\'un pendule élastique de masse m et raideur k est :', opts: ['T = 2*pi*racine(m/k)', 'T = 2*pi*racine(k/m)', 'T = m/k', 'T = k*m'], correct: 0 },
        { q: 'Dans un MRUV, la vitesse :', opts: ['Est constante', 'Varie linéairement avec t', 'Varie en t^2', 'Est nulle'], correct: 1 },
        { q: 'Le poids d\'un objet sur Terre est dirigé :', opts: ['Vers le haut', 'Vers le centre de la Terre', 'Horizontalement', 'Selon le mouvement'], correct: 1 },
    ];
    const pcExamQ: QDef[] = [
        { q: 'Un mobile a x(t) = 2t^2 - 3t + 1. Sa vitesse à t=2s est :', opts: ['1 m/s', '5 m/s', '8 m/s', '11 m/s'], correct: 1 },
        { q: 'Sur un plan incliné à 30 deg sans frottement, l\'accélération est :', opts: ['g', 'g/2', 'g*sqrt(3)/2', 'g/4'], correct: 1 },
        { q: 'L\'énergie cinétique d\'une masse m=2kg à v=10m/s est :', opts: ['10 J', '50 J', '100 J', '200 J'], correct: 2 },
        { q: 'La 3eme loi de Newton est :', opts: ['Inertie', 'F = ma', 'Action-réaction', 'Conservation de l\'énergie'], correct: 2 },
        { q: 'Pour un ressort de raideur k=100 N/m, la force pour x=0.05m :', opts: ['1 N', '5 N', '10 N', '50 N'], correct: 1 },
        { q: 'La période d\'un pendule simple de longueur L=1m (g=10) :', opts: ['~0.5 s', '~1 s', '~2 s', '~6.28 s'], correct: 2 },
        { q: 'Énergie mécanique d\'un oscillateur conservatif :', opts: ['Augmente', 'Diminue', 'Constante', 'Oscille'], correct: 2 },
        { q: 'Un objet en chute libre (sans frottement) a a =', opts: ['0', 'g', '-g', 'mg'], correct: 1 },
    ];

    const svtCourseQ: QDef[] = [
        { q: 'Combien de chromosomes possède un gamete humain ?', opts: ['46', '23', '92', '24'], correct: 1 },
        { q: 'En F2 (un gène, dominance complète), les proportions sont :', opts: ['1:1', '3:1', '9:3:3:1', '1:2:1'], correct: 1 },
        { q: 'Le crossing-over se produit pendant :', opts: ['Mitose', 'Prophase I de méiose', 'Métaphase II', 'Interphase'], correct: 1 },
        { q: 'L\'hémophilie est une maladie :', opts: ['Autosomique dominante', 'Liée à X récessive', 'Liée à Y', 'Mitochondriale'], correct: 1 },
        { q: 'Le brassage interchromosomique génère, chez l\'humain :', opts: ['2^23 combinaisons', '2^46 combinaisons', '23 combinaisons', '46 combinaisons'], correct: 0 },
    ];
    const svtExamQ: QDef[] = [
        { q: 'Un croisement test donne 50% de phénotypes parentaux et 50% de recombinés. Les gènes sont :', opts: ['Liés', 'Indépendants', 'Identiques', 'Sur Y'], correct: 1 },
        { q: 'Si distance génétique = 10 cM, le % de recombinaison est :', opts: ['1%', '10%', '50%', '90%'], correct: 1 },
        { q: 'L\'ADN est composé de :', opts: ['Acides aminés', 'Nucléotides', 'Sucres seulement', 'Protéines'], correct: 1 },
        { q: 'Combien de divisions dans la méiose ?', opts: ['1', '2', '3', '4'], correct: 1 },
        { q: 'Une femme vectrice (Xa X) et un homme sain : % filles atteintes ?', opts: ['0%', '25%', '50%', '100%'], correct: 0 },
        { q: 'Le caryotype 47,XXY correspond à :', opts: ['Trisomie 21', 'Klinefelter', 'Turner', 'Normal'], correct: 1 },
        { q: 'Les bases complémentaires de l\'ADN sont :', opts: ['A-T et G-C', 'A-G et T-C', 'A-C et T-G', 'A-U et G-C'], correct: 0 },
        { q: 'La méiose produit :', opts: ['2 cellules diploides', '4 cellules haploides', '4 cellules diploides', '2 cellules haploides'], correct: 1 },
    ];

    const philoCourseQ: QDef[] = [
        { q: 'Qui a énoncé "Je pense, donc je suis" ?', opts: ['Kant', 'Descartes', 'Sartre', 'Freud'], correct: 1 },
        { q: 'L\'inconscient freudien est :', opts: ['La conscience', 'Le subconscient pré-conscient', 'Des contenus refoulés inaccessibles', 'L\'instinct'], correct: 2 },
        { q: 'Le plan classique d\'une dissertation philosophique est :', opts: ['Avantages/Inconvénients', 'Thèse/Antithèse/Synthèse', 'Cause/Conséquence', 'Pour/Contre'], correct: 1 },
        { q: 'Selon Sartre, l\'inconscient est :', opts: ['Une vérité scientifique', 'Une mauvaise foi', 'Une fiction', 'Un héritage'], correct: 1 },
        { q: 'Le Surmoi représente, chez Freud :', opts: ['Les pulsions', 'La réalité', 'Les interdits moraux', 'Le rêve'], correct: 2 },
    ];
    const philoExamQ: QDef[] = [
        { q: 'Le doute hyperbolique cartésien sert à :', opts: ['Détruire la connaissance', 'Trouver une certitude indubitable', 'Critiquer la religion', 'Rejeter les sens'], correct: 1 },
        { q: 'Les actes manqués chez Freud révèlent :', opts: ['La fatigue', 'L\'inconscient', 'L\'inattention', 'La maladie'], correct: 1 },
        { q: 'Quel philosophe critique l\'inconscient comme mauvaise foi ?', opts: ['Hegel', 'Sartre', 'Nietzsche', 'Marx'], correct: 1 },
        { q: 'La conscience cartésienne est :', opts: ['Opaque', 'Transparente à elle-même', 'Inaccessible', 'Trompeuse'], correct: 1 },
        { q: 'Le Ça représente :', opts: ['La morale', 'Les pulsions', 'La raison', 'Le surmoi'], correct: 1 },
        { q: 'Une bonne problématique philosophique est :', opts: ['Une question simple', 'Une question avec tension', 'Une affirmation', 'Une réponse'], correct: 1 },
        { q: 'Au Bac TN, durée de l\'épreuve de philo :', opts: ['2h', '3h', '4h', '5h'], correct: 2 },
        { q: 'L\'introduction d\'une dissertation comporte :', opts: ['Seulement la thèse', 'Amorce, sujet, problématique, plan', 'La conclusion', 'Des exemples'], correct: 1 },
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
    console.log(`  ✓ ${quizzes.length} quiz/examens (avec ${quizzes.reduce((s, q) => s + q.questions.length, 0)} questions au total)`);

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
    console.log(`  ✓ ${totalAttempts} tentatives de quiz`);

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
    console.log(`  ✓ ${liveData.length} sessions live (4 passées + 4 à venir)`);

    // ═══════════════════════════════════════════════
    // 13. PLACEMENT TEST — English (B1/B2) Tunisian context
    // ═══════════════════════════════════════════════
    console.log('🌍 Seeding placement test...');
    const placement = await prisma.placementTest.create({
        data: {
            title: 'English Placement Test — Tunisian Bac Level',
            language: 'ENGLISH',
            isPublished: true,
            questions: {
                create: [
                    { order: 1, questionText: 'Tunis is the ___ of Tunisia.', options: ['country', 'capital', 'city', 'region'], correctOption: 1 },
                    { order: 2, questionText: 'I ___ in Sousse for five years.', options: ['live', 'lived', 'have lived', 'am living'], correctOption: 2 },
                    { order: 3, questionText: 'If I ___ more, I would pass the Bac with honours.', options: ['study', 'studied', 'had studied', 'studies'], correctOption: 1 },
                    { order: 4, questionText: 'The Medina of Tunis is famous ___ its souks.', options: ['of', 'for', 'with', 'about'], correctOption: 1 },
                    { order: 5, questionText: 'Choose the correct passive: "They build cars in Sousse."', options: ['Cars are built in Sousse.', 'Cars were built in Sousse.', 'Cars build in Sousse.', 'Cars been built in Sousse.'], correctOption: 0 },
                    { order: 6, questionText: 'My brother is ___ than me.', options: ['tall', 'taller', 'tallest', 'more tall'], correctOption: 1 },
                    { order: 7, questionText: '"How long have you been learning English?" — "___ three years."', options: ['Since', 'For', 'During', 'In'], correctOption: 1 },
                    { order: 8, questionText: 'Which is correct? "I wish I ___ more time to revise."', options: ['have', 'had', 'will have', 'having'], correctOption: 1 },
                    { order: 9, questionText: 'Reported speech: He said, "I am tired." → He said that he ___ tired.', options: ['is', 'was', 'were', 'has been'], correctOption: 1 },
                    { order: 10, questionText: 'Pick the closest meaning of "to overcome".', options: ['to give up', 'to succeed despite difficulties', 'to ignore', 'to avoid'], correctOption: 1 },
                ],
            },
        },
    });
    console.log(`  ✓ Placement test "${placement.title}" with 10 questions`);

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
                    { order: 7, questionText: 'Was bedeutet "die Gesundheit"?', options: ['La santé', 'La éducation', 'Le travail', 'La famille'], correctOption: 0 },
                    { order: 8, questionText: 'Der Genitiv von "der Mann":', options: ['des Mannes', 'dem Mann', 'den Mann', 'der Mann'], correctOption: 0 },
                ],
            },
        },
    });
    console.log(`  ✓ Placement test "${placementGer.title}" with 8 questions`);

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
                    { order: 5, questionText: '¿Qué significa "el trabajo"?', options: ['Le travail', 'La maison', 'La école', 'Le temps'], correctOption: 0 },
                    { order: 6, questionText: '"Si ___ tiempo, estudiaría español."', options: ['tengo', 'tuve', 'tuviera', 'tendré'], correctOption: 2 },
                    { order: 7, questionText: 'El pretérito imperfecto de "comer" (yo):', options: ['comí', 'comía', 'como', 'comeré'], correctOption: 1 },
                    { order: 8, questionText: '"Me gusta ___ música."', options: ['el', 'la', 'lo', 'le'], correctOption: 1 },
                ],
            },
        },
    });
    console.log(`  ✓ Placement test "${placementEsp.title}" with 8 questions`);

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
                    { order: 5, questionText: 'Cosa significa "la salute"?', options: ['La santé', 'La éducation', 'Le travail', 'La maison'], correctOption: 0 },
                    { order: 6, questionText: '"Se ___ tempo, studierei italiano."', options: ['ho', 'avevo', 'avessi', 'avrò'], correctOption: 2 },
                    { order: 7, questionText: 'Limperfetto di "essere" (io):', options: ['fui', 'ero', 'sono', 'sarò'], correctOption: 1 },
                    { order: 8, questionText: '"Mi piace ___ musica."', options: ['il', 'la', 'lo', 'le'], correctOption: 1 },
                ],
            },
        },
    });
    console.log(`  ✓ Placement test "${placementIta.title}" with 8 questions`);


    // ═══════════════════════════════════════════════
    // 14. NOTIFICATIONS — admin announcements + reads
    // ═══════════════════════════════════════════════
    console.log('🔔 Seeding notifications...');
    const notifs = [
        { title: 'Bienvenue sur EduPlus Academy 🎓', message: 'Prépare ton Bac avec nos formateurs experts. Bonne réussite !', target: 'ALL', type: 'ADMIN', createdAt: daysAgo(30) },
        { title: 'Nouveau cours disponible', message: 'Le cours "Suites numériques" vient d’être publié par M. Ahmed Belhadj.', target: 'ALL', type: 'COURSE', createdAt: daysAgo(10) },
        { title: 'Examen Blanc Maths Bac', message: 'Examen blanc programmé cette semaine — révisez les chapitres 1 à 4.', target: 'ALL', type: 'QUIZ', createdAt: daysAgo(4) },
        { title: 'Séance Live ce soir', message: 'Marathon Bac — Toutes les suites avec M. Ahmed à 20h.', target: 'ALL', type: 'LIVE', createdAt: hoursAgo(8) },
        { title: 'Félicitations 🎉', message: 'Tu viens de débloquer le badge “First Steps”. Continue sur ta lancée !', target: 'ALL', type: 'ACHIEVEMENT', createdAt: daysAgo(2) },
    ];
    const createdNotifs = [];
    for (const n of notifs) {
        createdNotifs.push(await prisma.notification.create({ data: n as any }));
    }
    // Rayen has read the first 3, last 2 are unread
    for (const n of createdNotifs.slice(0, 3)) {
        await prisma.notificationRead.create({ data: { userId: rayen.id, notificationId: n.id } });
    }
    console.log(`  ✓ ${createdNotifs.length} notifications (3 read, 2 unread for Rayen)`);

    // ═══════════════════════════════════════════════
    // 15. CONVERSATIONS & MESSAGES
    // ═══════════════════════════════════════════════
    console.log('💬 Seeding conversations & messages...');
    // DM: Rayen ↔ M. Ahmed (Maths)
    const dmAhmed = await prisma.conversation.create({
        data: {
            type: 'DIRECT',
            participants: { create: [{ userId: rayen.id }, { userId: trAhmed.id }] },
        },
    });
    const dmMessagesAhmed = [
        { senderId: rayen.id, content: 'Bonjour Monsieur, je n’ai pas bien compris la récurrence dans l’exercice 3.', createdAt: daysAgo(3) },
        { senderId: trAhmed.id, content: 'Salut Rayen 👋 Tu dois prouver P(0) puis supposer P(n) et montrer P(n+1). Regarde la vidéo du module 2.', createdAt: daysAgo(3) },
        { senderId: rayen.id, content: 'Merci Monsieur, c’est plus clair maintenant. Je vais refaire l’exercice ce soir.', createdAt: daysAgo(3) },
        { senderId: trAhmed.id, content: 'Parfait. Envoie-moi ta solution demain, on en discutera en live.', createdAt: daysAgo(2) },
        { senderId: rayen.id, content: 'Très bien Monsieur, à demain !', createdAt: hoursAgo(20) },
    ];
    for (const m of dmMessagesAhmed) {
        await prisma.message.create({ data: { ...m, conversationId: dmAhmed.id } });
    }

    // DM: Rayen ↔ Sarah (English)
    const dmSarah = await prisma.conversation.create({
        data: {
            type: 'DIRECT',
            participants: { create: [{ userId: rayen.id }, { userId: trSarah.id }] },
        },
    });
    const dmMessagesSarah = [
        { senderId: trSarah.id, content: 'Hi Rayen! Great job on yesterday’s speaking practice. Keep working on those phrasal verbs.', createdAt: daysAgo(2) },
        { senderId: rayen.id, content: 'Thank you Miss! I’ll prepare a small text about Sidi Bou Saïd for next session.', createdAt: hoursAgo(36) },
        { senderId: trSarah.id, content: 'Excellent idea 👍 Don’t forget to use the past simple and the present perfect.', createdAt: hoursAgo(35) },
    ];
    for (const m of dmMessagesSarah) {
        await prisma.message.create({ data: { ...m, conversationId: dmSarah.id } });
    }

    // GROUP CHAT: Maths Bac SE G1
    const grpChatMath = await prisma.conversation.create({
        data: {
            type: 'GROUP',
            name: 'Maths Bac SE — G1',
            groupId: grpMath.id,
            participants: {
                create: [
                    { userId: trAhmed.id }, { userId: rayen.id },
                    { userId: stYassine.id }, { userId: stMariem.id }, { userId: stNour.id }, { userId: stHamza.id },
                ]
            },
        },
    });
    const grpMsgs = [
        { senderId: trAhmed.id, content: '📘 Le sujet du Bac blanc 2024 est en pièce jointe. Travaillez-le et on corrige en live demain.', createdAt: daysAgo(6) },
        { senderId: stYassine.id, content: 'Merci Monsieur ! Question 4, on doit utiliser la méthode du nombre dérivé ?', createdAt: daysAgo(6) },
        { senderId: trAhmed.id, content: 'Oui Yassine, exactement. Bonne intuition.', createdAt: daysAgo(6) },
        { senderId: rayen.id, content: 'Monsieur, l’exercice 2 partie B m’a semblé difficile, vous pouvez le refaire en live ?', createdAt: daysAgo(5) },
        { senderId: stMariem.id, content: 'Pareil pour moi 😅', createdAt: daysAgo(5) },
        { senderId: trAhmed.id, content: 'On le refait demain en début de session, pas de souci 💪', createdAt: daysAgo(5) },
        { senderId: stNour.id, content: 'Top, merci Monsieur !', createdAt: daysAgo(5) },
        { senderId: rayen.id, content: 'On peut aussi discuter du sujet de session contrôle ?', createdAt: hoursAgo(12) },
        { senderId: trAhmed.id, content: 'Bien sûr, je le prépare pour la prochaine séance.', createdAt: hoursAgo(11) },
    ];
    for (const m of grpMsgs) {
        await prisma.message.create({ data: { ...m, conversationId: grpChatMath.id } });
    }
    console.log('  ✓ 2 DMs (Ahmed, Sarah) + 1 group chat (Maths Bac SE G1) with rich messages');

    // ═══════════════════════════════════════════════
    // 16. ACHIEVEMENTS — catalog
    // ═══════════════════════════════════════════════
    console.log('🏆 Seeding achievements catalog...');
    const achievementDefs = [
        { key: 'FIRST_LESSON', title: 'First Steps', description: 'Termine ta toute première leçon.', icon: '🌱', xpReward: 50, category: 'LESSON', threshold: 1 },
        { key: 'TEN_LESSONS', title: 'Apprenant assidu', description: 'Termine 10 leçons.', icon: '📚', xpReward: 200, category: 'LESSON', threshold: 10 },
        { key: 'FIRST_QUIZ', title: 'Quiz Rookie', description: 'Complète ton premier quiz.', icon: '📝', xpReward: 50, category: 'QUIZ', threshold: 1 },
        { key: 'PERFECT_QUIZ', title: 'Score Parfait', description: 'Obtiens 100% à un quiz.', icon: '🎯', xpReward: 150, category: 'QUIZ', threshold: 1 },
        { key: 'STREAK_3', title: 'En Forme', description: 'Maintiens une série de 3 jours.', icon: '🔥', xpReward: 75, category: 'STREAK', threshold: 3 },
        { key: 'STREAK_7', title: 'Une Semaine !', description: 'Maintiens une série de 7 jours consécutifs.', icon: '⚡', xpReward: 200, category: 'STREAK', threshold: 7 },
        { key: 'STREAK_30', title: 'Inarrêtable', description: 'Maintiens une série de 30 jours.', icon: '💎', xpReward: 1000, category: 'STREAK', threshold: 30 },
        { key: 'FIRST_COURSE', title: 'Premier Diplôme', description: 'Termine ton premier cours.', icon: '🎓', xpReward: 300, category: 'COURSE', threshold: 1 },
        { key: 'XP_1000', title: 'Mille Points !', description: 'Cumule 1000 XP.', icon: '⭐', xpReward: 100, category: 'XP', threshold: 1000 },
        { key: 'XP_5000', title: 'Légende', description: 'Cumule 5000 XP.', icon: '👑', xpReward: 500, category: 'XP', threshold: 5000 },
    ];
    for (const a of achievementDefs) {
        await prisma.achievement.upsert({ where: { key: a.key }, update: a, create: a });
    }
    const allAchievements = await prisma.achievement.findMany();
    console.log(`  ✓ ${allAchievements.length} achievements dans le catalogue`);

    // ═══════════════════════════════════════════════
    // 17. GAMIFICATION — Rayen is the star, others varied
    // ═══════════════════════════════════════════════
    console.log('🎮 Seeding gamification (XP, streaks)...');
    const gamifData = [
        { userId: rayen.id, totalXp: 4250, currentStreak: 12, longestStreak: 18, lastActiveDate: hoursAgo(4), lessonsCompleted: 28, coursesCompleted: 1, quizzesCompleted: 9 },
        { userId: stYassine.id, totalXp: 3100, currentStreak: 5, longestStreak: 14, lastActiveDate: hoursAgo(10), lessonsCompleted: 22, coursesCompleted: 0, quizzesCompleted: 7 },
        { userId: stMariem.id, totalXp: 5100, currentStreak: 21, longestStreak: 21, lastActiveDate: hoursAgo(2), lessonsCompleted: 35, coursesCompleted: 2, quizzesCompleted: 11 },
        { userId: stNour.id, totalXp: 1850, currentStreak: 2, longestStreak: 6, lastActiveDate: daysAgo(1), lessonsCompleted: 14, coursesCompleted: 0, quizzesCompleted: 5 },
        { userId: stHamza.id, totalXp: 850, currentStreak: 0, longestStreak: 4, lastActiveDate: daysAgo(3), lessonsCompleted: 7, coursesCompleted: 0, quizzesCompleted: 2 },
    ];
    for (const g of gamifData) {
        await prisma.userGamification.upsert({ where: { userId: g.userId }, update: g, create: g });
    }

    // Rayen unlocks: First Steps, Ten Lessons, First Quiz, Perfect Quiz, Streak 3, Streak 7, First Course, XP 1000
    const rayenUnlocks = ['FIRST_LESSON', 'TEN_LESSONS', 'FIRST_QUIZ', 'PERFECT_QUIZ', 'STREAK_3', 'STREAK_7', 'FIRST_COURSE', 'XP_1000'];
    for (let i = 0; i < rayenUnlocks.length; i++) {
        const a = allAchievements.find(x => x.key === rayenUnlocks[i]);
        if (a) {
            await prisma.userAchievement.upsert({
                where: { userId_achievementId: { userId: rayen.id, achievementId: a.id } },
                update: {},
                create: { userId: rayen.id, achievementId: a.id, unlockedAt: daysAgo(rayenUnlocks.length - i) },
            });
        }
    }
    // Mariem unlocks more (top of leaderboard)
    const mariemUnlocks = ['FIRST_LESSON', 'TEN_LESSONS', 'FIRST_QUIZ', 'PERFECT_QUIZ', 'STREAK_3', 'STREAK_7', 'STREAK_30', 'FIRST_COURSE', 'XP_1000', 'XP_5000'];
    for (let i = 0; i < mariemUnlocks.length; i++) {
        const a = allAchievements.find(x => x.key === mariemUnlocks[i]);
        if (a) {
            await prisma.userAchievement.upsert({
                where: { userId_achievementId: { userId: stMariem.id, achievementId: a.id } },
                update: {},
                create: { userId: stMariem.id, achievementId: a.id, unlockedAt: daysAgo(mariemUnlocks.length - i) },
            });
        }
    }
    // Yassine 5
    const yassineUnlocks = ['FIRST_LESSON', 'TEN_LESSONS', 'FIRST_QUIZ', 'STREAK_3', 'XP_1000'];
    for (const k of yassineUnlocks) {
        const a = allAchievements.find(x => x.key === k);
        if (a) {
            await prisma.userAchievement.upsert({
                where: { userId_achievementId: { userId: stYassine.id, achievementId: a.id } },
                update: {},
                create: { userId: stYassine.id, achievementId: a.id },
            });
        }
    }
    // Nour 3, Hamza 1
    for (const k of ['FIRST_LESSON', 'FIRST_QUIZ', 'STREAK_3']) {
        const a = allAchievements.find(x => x.key === k);
        if (a) await prisma.userAchievement.upsert({
            where: { userId_achievementId: { userId: stNour.id, achievementId: a.id } },
            update: {},
            create: { userId: stNour.id, achievementId: a.id },
        });
    }
    const aFirst = allAchievements.find(x => x.key === 'FIRST_LESSON');
    if (aFirst) await prisma.userAchievement.upsert({
        where: { userId_achievementId: { userId: stHamza.id, achievementId: aFirst.id } },
        update: {},
        create: { userId: stHamza.id, achievementId: aFirst.id },
    });
    const totalUserAchievements = await prisma.userAchievement.count();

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

    // New detailed gmail students gamification
    const newGamif = [
        { u: stAdam,      xp: 3800, streak: 9,  longest: 15, lessons: 24, courses: 1, quizzes: 6 },
        { u: stRim,       xp: 2900, streak: 6,  longest: 12, lessons: 19, courses: 0, quizzes: 4 },
        { u: stDonia,     xp: 2500, streak: 4,  longest:  9, lessons: 17, courses: 0, quizzes: 3 },
        { u: stLina,      xp: 2200, streak: 3,  longest:  8, lessons: 15, courses: 0, quizzes: 3 },
        { u: stSamiG,     xp: 1900, streak: 5,  longest:  7, lessons: 13, courses: 0, quizzes: 2 },
        { u: stKhalil,    xp: 1700, streak: 2,  longest:  6, lessons: 11, courses: 0, quizzes: 2 },
        { u: stInesM,     xp: 1400, streak: 1,  longest:  5, lessons:  9, courses: 0, quizzes: 1 },
        { u: stAnis,      xp: 1100, streak: 0,  longest:  4, lessons:  7, courses: 0, quizzes: 1 },
        { u: stLeila,     xp:  900, streak: 4,  longest:  6, lessons:  8, courses: 0, quizzes: 1 },
        { u: stMehdiN,    xp:  750, streak: 2,  longest:  4, lessons:  6, courses: 0, quizzes: 1 },
        { u: stSaraDridi, xp:  500, streak: 3,  longest:  4, lessons:  4, courses: 0, quizzes: 0 },
        { u: stFatma,     xp:  400, streak: 2,  longest:  3, lessons:  4, courses: 0, quizzes: 0 },
        { u: stOmar,      xp:  300, streak: 1,  longest:  2, lessons:  3, courses: 0, quizzes: 0 },
        { u: stSofia,     xp: 1600, streak: 6,  longest:  9, lessons: 10, courses: 0, quizzes: 2 },
        { u: stJames,     xp: 2000, streak: 7,  longest: 11, lessons: 14, courses: 0, quizzes: 3 },
    ];
    for (const g of newGamif) {
        await prisma.userGamification.upsert({
            where: { userId: g.u.id },
            update: {},
            create: { userId: g.u.id, totalXp: g.xp, currentStreak: g.streak, longestStreak: g.longest, lastActiveDate: hoursAgo(Math.floor(Math.random() * 20) + 1), lessonsCompleted: g.lessons, coursesCompleted: g.courses, quizzesCompleted: g.quizzes },
        });
        // Give basic achievements to active new students
        for (const k of ['FIRST_LESSON', ...(g.xp >= 1000 ? ['XP_1000'] : []), ...(g.streak >= 3 ? ['STREAK_3'] : [])]) {
            const a = allAchievements.find((x: any) => x.key === k);
            if (a) await prisma.userAchievement.upsert({ where: { userId_achievementId: { userId: g.u.id, achievementId: a.id } }, update: {}, create: { userId: g.u.id, achievementId: a.id } });
        }
    }

    // Background students gamification (XP + streak only, no achievements)
    for (const bg of bgStudents) {
        await prisma.userGamification.upsert({
            where: { userId: bg.user.id },
            update: {},
            create: { userId: bg.user.id, totalXp: bg.xp, currentStreak: bg.streak, longestStreak: bg.streak + Math.floor(Math.random() * 5), lastActiveDate: daysAgo(Math.floor(Math.random() * 7) + 1), lessonsCompleted: Math.floor(bg.xp / 100), coursesCompleted: 0, quizzesCompleted: 0 },
        });
    }

    console.log(`  ✓ ${6 + 15 + bgStudents.length} étudiants gamifiés, ${totalUserAchievements} achievements débloqués (catalogue)`);

    // ═══════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════
    console.log('\n═══════════════════════════════════════════════');
    console.log('✅ SEED COMPLETE — Presentation ready!');
    console.log('═══════════════════════════════════════════════\n');
    console.log('🎓 STAR STUDENT     : rayen@eduplus.tn / password123');
    console.log('👨‍🏫 TRAINERS         : ahmed.math@ , mehdi.pc@ , salma.svt@ , karim.philo@ , sarah.english@eduplus.tn / password123');
    console.log('👨‍💼 ADMIN            : admin@eduplus.tn / password123');
    console.log('👥 CLASSMATES       : yassine@ , mariem@ , nour@ , hamza@eduplus.tn / password123');
    console.log('🌍 LANGUE STUDENT   : aya@eduplus.tn / password123');
    console.log('');
    console.log('📧 NEW GMAIL STUDENTS (password123):');
    console.log('   Bac SE    : adam.benhajali , rim.chaabani , donia.ferchichi , lina.trabelsi @gmail.com');
    console.log('              sami.gharbi , khalil.bouzid , ines.mansour , anis.slama @gmail.com');
    console.log('   Collège   : leila.karoui , mehdi.nasri , sara.dridi @gmail.com');
    console.log('   Primaire  : fatma.hamdi , omar.belkhir @gmail.com');
    console.log('   Langues   : sofia.rodriguez , james.wilson @gmail.com');
    console.log('   Background: ahmed.karray1 … chayma.ferchichi30 @gmail.com (30 students)');
    console.log('');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
        await pool.end();
    });
