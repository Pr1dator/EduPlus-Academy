/// <reference types="node" />
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('🌱 Seeding language packs...');

    const languagePacks = [
        { name: 'Anglais', description: 'Maîtrisez la langue de Shakespeare avec nos experts.', category: 'Language', hours: 40 },
        { name: 'Français', description: 'Perfectionnez votre français académique et professionnel.', category: 'Language', hours: 40 },
        { name: 'Italien', description: 'Immergez-vous dans la langue et la culture italienne.', category: 'Language', hours: 40 },
        { name: 'Espagnol', description: 'Apprenez l\'espagnol pour voyager ou travailler.', category: 'Language', hours: 40 },
        { name: 'Allemand', description: 'Maîtrisez l\'allemand pour vos études ou votre carrière.', category: 'Language', hours: 40 },
    ];

    for (const pack of languagePacks) {
        await prisma.pack.upsert({
            where: { name: pack.name },
            update: { category: pack.category, description: pack.description, hours: pack.hours },
            create: pack,
        });
        console.log(`✅ Pack ${pack.name} upserted.`);
    }

    console.log('🌿 Seeding complete!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
