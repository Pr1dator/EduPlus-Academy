import 'dotenv/config';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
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
    // Language proficiency levels
    { name: 'A1', category: 'Language', order: 101 },
    { name: 'A2', category: 'Language', order: 102 },
    { name: 'B1', category: 'Language', order: 103 },
    { name: 'B2', category: 'Language', order: 104 },
    { name: 'C1', category: 'Language', order: 105 },
    { name: 'C2', category: 'Language', order: 106 },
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
