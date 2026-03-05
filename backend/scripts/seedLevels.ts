
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const levels = [
    { name: '1ère Primaire', order: 1 },
    { name: '2ème Primaire', order: 2 },
    { name: '3ème Primaire', order: 3 },
    { name: '4ème Primaire', order: 4 },
    { name: '5ème Primaire', order: 5 },
    { name: '6ème Primaire', order: 6 },
    { name: '7ème Base', order: 7 },
    { name: '8ème Base', order: 8 },
    { name: '9ème Base', order: 9 },
    { name: '1ère Secondaire', order: 10 },
    { name: '2ème Secondaire', order: 11 },
    { name: '3ème Secondaire', order: 12 },
    { name: 'Bac', order: 13 },
];

async function main() {
    console.log('Seeding academic levels...');
    for (const level of levels) {
        await prisma.level.upsert({
            where: { name: level.name },
            update: { order: level.order },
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
    });
