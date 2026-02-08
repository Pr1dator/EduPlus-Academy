import 'dotenv/config';
import prisma from './src/lib/prisma';

async function main() {
    console.log('Connecting to Prisma...');
    try {
        await prisma.$connect();
        console.log('Connected successfully!');
        const count = await prisma.user.count();
        console.log('User count:', count);
    } catch (e) {
        console.error('Connection failed:');
        console.error(e);
    } finally {
        await prisma.$disconnect();
    }
}

main();
