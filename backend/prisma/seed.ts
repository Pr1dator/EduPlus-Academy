import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role, AcademicLevel, Specialty, LessonType } from '@prisma/client';
import bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Starting seed...');

    // Clear existing data (wrapped in try/catch in case tables don't exist yet)
    try {
        await prisma.enrollment.deleteMany({});
        await prisma.message.deleteMany({});
        await prisma.lesson.deleteMany({});
        await prisma.module.deleteMany({});
        await prisma.course.deleteMany({});
        await prisma.user.deleteMany({});
        await prisma.class.deleteMany({});
        console.log('Existing data cleared.');
    } catch (e) {
        console.log('No existing data to clear or tables missing (will be created during seeding if structure is correct).');
    }

    const hashedPassword = await bcrypt.hash('password123', 10);

    // 1. Create Classes
    const classA = await prisma.class.create({
        data: {
            name: 'BAC Science 1',
            level: AcademicLevel.BAC,
            specialty: Specialty.SCIENCE,
        },
    });

    const classB = await prisma.class.create({
        data: {
            name: '2ème Année Technique',
            level: AcademicLevel.DEUXIEME_ANNEE,
            specialty: Specialty.TECHNIQUE,
        },
    });

    // 2. Create Users
    const trainer = await prisma.user.create({
        data: {
            email: 'trainer@eduplus.com',
            password: hashedPassword,
            fullName: 'Sarah Connor',
            role: Role.TRAINER,
        },
    });

    const student = await prisma.user.create({
        data: {
            email: 'student@eduplus.com',
            password: hashedPassword,
            fullName: 'John Doe',
            role: Role.STUDENT,
            classId: classA.id,
        },
    });

    console.log('Users created: trainer@eduplus.com, student@eduplus.com');

    // 3. Create a Course with Modules and Lessons
    const course = await prisma.course.create({
        data: {
            title: 'Mastering React & Framer Motion',
            description: 'Apprenez à créer des interfaces incroyables avec React et Framer Motion, exactement comme sur Coursera.',
            published: true,
            authorId: trainer.id,
            classId: classA.id,
            level: AcademicLevel.BAC,
            specialty: Specialty.SCIENCE,
            thumbnailUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200',
            modules: {
                create: [
                    {
                        title: 'Introduction au Design System',
                        order: 1,
                        lessons: {
                            create: [
                                {
                                    title: 'Bienvenue dans le cours',
                                    type: LessonType.VIDEO,
                                    url: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
                                    order: 1,
                                },
                                {
                                    title: 'Les bases de React',
                                    type: LessonType.TEXT,
                                    content: 'React est une bibliothèque JavaScript pour créer des interfaces utilisateur...',
                                    order: 2,
                                },
                            ],
                        },
                    },
                    {
                        title: 'Théorie des Couleurs & Accessibilité',
                        order: 2,
                        lessons: {
                            create: [
                                {
                                    title: 'Guide complet des couleurs',
                                    type: LessonType.PDF,
                                    url: 'https://example.com/color-guide.pdf',
                                    order: 1,
                                },
                                {
                                    title: 'Accessibilité Web 101',
                                    type: LessonType.TEXT,
                                    content: 'L\'accessibilité est cruciale pour un web inclusif...',
                                    order: 2,
                                },
                            ],
                        },
                    },
                ],
            },
        },
    });

    console.log('Course created with modules and lessons');

    // 4. Create Messages
    await prisma.message.createMany({
        data: [
            {
                content: 'Bonjour tout le monde ! Prêt pour le cours de React ?',
                senderId: trainer.id,
                classId: classA.id,
            },
            {
                content: 'Oui ! Je suis très impatient d\'apprendre Framer Motion.',
                senderId: student.id,
                classId: classA.id,
            },
            {
                content: 'N\'oubliez pas de consulter le PDF sur les couleurs.',
                senderId: trainer.id,
                classId: classA.id,
            },
        ],
    });

    // 5. Enroll student
    await prisma.enrollment.create({
        data: {
            userId: student.id,
            courseId: course.id,
        },
    });

    console.log('Messages created and student enrolled');
    console.log('Seed completed successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
