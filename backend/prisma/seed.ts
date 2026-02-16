import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import bcrypt from 'bcrypt';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Start seeding...');

    // 1. Clear existing data
    await prisma.message.deleteMany();
    await prisma.conversationParticipant.deleteMany();
    await prisma.conversation.deleteMany();
    await prisma.enrollment.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.module.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
    await prisma.class.deleteMany();

    // 2. Passwords
    const password = await bcrypt.hash('password123', 10);

    // 3. Create Classes
    const classDev = await prisma.class.create({
        data: { name: 'Génie Logiciel 1A', level: 'PREMIERE_ANNEE', specialty: 'GENERAL' }
    });
    const classDesign = await prisma.class.create({
        data: { name: 'Design Graphique 2A', level: 'DEUXIEME_ANNEE', specialty: 'GENERAL' }
    });
    const classManagement = await prisma.class.create({
        data: { name: 'Marketing Digital BAC', level: 'BAC', specialty: 'TECHNIQUE' }
    });

    // 4. Create Trainers
    const trainer1 = await prisma.user.create({
        data: {
            fullName: 'Jean Dupont',
            email: 'jean.dupont@eduplus.com',
            password,
            role: 'TRAINER',
            taughtClasses: { connect: [{ id: classDev.id }, { id: classDesign.id }] }
        }
    });

    const trainer2 = await prisma.user.create({
        data: {
            fullName: 'Sarah Bernard',
            email: 'sarah.b@eduplus.com',
            password,
            role: 'TRAINER',
            taughtClasses: { connect: [{ id: classManagement.id }] }
        }
    });

    // 5. Create Students with different Language Levels
    const student1 = await prisma.user.create({
        data: {
            fullName: 'Alex Smith',
            email: 'alex@student.com',
            password,
            role: 'STUDENT',
            classId: classDev.id,
            languageLevel: 'BEGINNER'
        }
    });

    const student2 = await prisma.user.create({
        data: {
            fullName: 'Marie Curie',
            email: 'marie@student.com',
            password,
            role: 'STUDENT',
            classId: classDesign.id,
            languageLevel: 'INTERMEDIATE'
        }
    });

    const student3 = await prisma.user.create({
        data: {
            fullName: 'Robert Oppenheimer',
            email: 'robert@student.com',
            password,
            role: 'STUDENT',
            classId: classManagement.id,
            languageLevel: 'ADVANCED'
        }
    });

    // 6. Create Courses (Class-specific)
    await prisma.course.create({
        data: {
            title: 'Introduction à React',
            description: 'Les bases de React.js et des hooks.',
            authorId: trainer1.id,
            classId: classDev.id,
            type: 'CLASS',
            published: true,
            modules: {
                create: [
                    {
                        title: 'Installation',
                        lessons: {
                            create: [{ title: 'Configuration Node.js', type: 'VIDEO', url: 'https://example.com/v1' }]
                        }
                    }
                ]
            }
        }
    });

    // 7. Create Language Courses (Progressive)
    await prisma.course.create({
        data: {
            title: 'Anglais Débutant',
            description: 'Apprenez les bases de la communication.',
            authorId: trainer2.id,
            type: 'LANGUAGE',
            languageLevel: 'BEGINNER',
            published: true,
        }
    });

    await prisma.course.create({
        data: {
            title: 'Business English',
            description: 'Communication professionnelle pour le travail.',
            authorId: trainer2.id,
            type: 'LANGUAGE',
            languageLevel: 'INTERMEDIATE',
            published: true,
        }
    });

    await prisma.course.create({
        data: {
            title: 'Advanced Literature',
            description: 'Analyse approfondie des textes classiques.',
            authorId: trainer2.id,
            type: 'LANGUAGE',
            languageLevel: 'ADVANCED',
            published: true,
        }
    });

    // 8. Create Conversations
    // Class Chat for classDev
    const classConv = await prisma.conversation.create({
        data: {
            name: classDev.name,
            type: 'CLASS',
            classId: classDev.id,
        }
    });

    await prisma.message.create({
        data: {
            content: 'Bienvenue dans le chat de votre classe !',
            senderId: trainer1.id,
            conversationId: classConv.id
        }
    });

    // DM between trainer1 and student1
    const dmConv = await prisma.conversation.create({
        data: {
            type: 'DIRECT',
            participants: {
                create: [
                    { userId: trainer1.id },
                    { userId: student1.id }
                ]
            }
        }
    });

    await prisma.message.create({
        data: {
            content: 'Bonjour Alex, as-tu des questions sur le dernier cours ?',
            senderId: trainer1.id,
            conversationId: dmConv.id
        }
    });

    console.log('✅ Seeding absolute success!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
