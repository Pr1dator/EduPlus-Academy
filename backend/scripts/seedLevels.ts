import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool as any);
const prisma = new PrismaClient({ adapter });

const levels = [
    // Academic levels
    { name: '1ère Primaire', category: 'PRIMARY', order: 1 },
    { name: '2ème Primaire', category: 'PRIMARY', order: 2 },
    { name: '3ème Primaire', category: 'PRIMARY', order: 3 },
    { name: '4ème Primaire', category: 'PRIMARY', order: 4 },
    { name: '5ème Primaire', category: 'PRIMARY', order: 5 },
    { name: '6ème Primaire', category: 'PRIMARY', order: 6 },
    { name: '7ème Base', category: 'COLLÈGE', order: 7 },
    { name: '8ème Base', category: 'COLLÈGE', order: 8 },
    { name: '9ème Base', category: 'COLLÈGE', order: 9 },
    { name: '1ère Secondaire', category: 'SECOND', order: 10 },
    { name: '2ème Secondaire', category: 'SECOND', order: 11 },
    { name: '3ème Secondaire', category: 'SECOND', order: 12 },
    { name: 'Bac', category: 'SECOND', order: 13 },
    // Language proficiency levels (Language + CEFR)
    { name: 'Anglais A1', category: 'Language', order: 20 },
    { name: 'Anglais A2', category: 'Language', order: 21 },
    { name: 'Anglais B1', category: 'Language', order: 22 },
    { name: 'Anglais B2', category: 'Language', order: 23 },
    { name: 'Anglais C1', category: 'Language', order: 24 },
    { name: 'Anglais C2', category: 'Language', order: 25 },
    { name: 'Français A1', category: 'Language', order: 30 },
    { name: 'Français A2', category: 'Language', order: 31 },
    { name: 'Français B1', category: 'Language', order: 32 },
    { name: 'Français B2', category: 'Language', order: 33 },
    { name: 'Français C1', category: 'Language', order: 34 },
    { name: 'Français C2', category: 'Language', order: 35 },
    { name: 'Italien A1', category: 'Language', order: 40 },
    { name: 'Italien A2', category: 'Language', order: 41 },
    { name: 'Italien B1', category: 'Language', order: 42 },
    { name: 'Italien B2', category: 'Language', order: 43 },
    { name: 'Italien C1', category: 'Language', order: 44 },
    { name: 'Italien C2', category: 'Language', order: 45 },
    { name: 'Allemand A1', category: 'Language', order: 50 },
    { name: 'Allemand A2', category: 'Language', order: 51 },
    { name: 'Allemand B1', category: 'Language', order: 52 },
    { name: 'Allemand B2', category: 'Language', order: 53 },
    { name: 'Allemand C1', category: 'Language', order: 54 },
    { name: 'Allemand C2', category: 'Language', order: 55 },
    { name: 'Espagnol A1', category: 'Language', order: 60 },
    { name: 'Espagnol A2', category: 'Language', order: 61 },
    { name: 'Espagnol B1', category: 'Language', order: 62 },
    { name: 'Espagnol B2', category: 'Language', order: 63 },
    { name: 'Espagnol C1', category: 'Language', order: 64 },
    { name: 'Espagnol C2', category: 'Language', order: 65 },
];

async function main() {
    console.log('Seeding academic & language levels...');
    for (const level of levels) {
        await prisma.level.upsert({
            where: { name: level.name },
            update: { order: level.order, category: level.category },
            create: level,
        });
    }
    console.log('Seeding completed.');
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
