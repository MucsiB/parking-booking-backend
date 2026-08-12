import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
    console.log('Database initialization in progress...');

    // Opcionális: Töröljük a meglévő adatokat, hogy többszöri lefutásnál ne duplikálódjanak
    await prisma.booking.deleteMany();
    await prisma.parkingSpot.deleteMany();

    const spots = [];

    for (let i = 1; i <= 20; i++) {
        // Típusok elosztása az extra feladatnak megfelelően
        let spotType = 'regular';
        if (i <= 3) {
            spotType = 'disabled'; // 1-3. hely mozgáskorlátozottaknak
        } else if (i >= 18) {
            spotType = 'vip';      // 18-20. hely VIP
        }

        spots.push({
            id: i,
            name: `A-${i.toString().padStart(2, '0')}`, // Pl. A-01, A-02...
            type: spotType,
        });
    }

    // Adatok beszúrása
    await prisma.parkingSpot.createMany({
        data: spots,
    });

    console.log('Initialization complete!');
}

main()
    .catch((e) => {
        console.error('Error occurred during seeding:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });