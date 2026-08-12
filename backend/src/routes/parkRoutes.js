import express from 'express';
import prisma from '../prismaClient.js';

const router = express.Router();

// 1. GET /spots - Lekéri az összes parkolóhelyet
router.get('/spots', async (req, res) => {
    try {
        const spots = await prisma.parkingSpot.findMany();
        res.json(spots);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch parking spots' });
    }
});

// 2. GET /spots/:spotId/bookings - Egy adott parkolóhely foglalásainak lekérdezése
router.get('/spots/:spotId/bookings', async (req, res) => {
    const { spotId } = req.params;
    try {
        const bookings = await prisma.booking.findMany({
            where: { parkingSpotId: Number(spotId) },
        });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch bookings for this spot' });
    }
});

// 3. POST /bookings - Új parkolóhely foglalása
router.post('/bookings', async (req, res) => {
    const { licensePlate, startTime, endTime, parkingSpotId } = req.body;
    const parsedParkingSpotId = Number(parkingSpotId);

    if (!licensePlate || !startTime || !endTime || !Number.isInteger(parsedParkingSpotId)) {
        return res.status(400).json({ error: 'licensePlate, startTime, endTime and a numeric parkingSpotId are required' });
    }

    const parsedStartTime = new Date(startTime);
    const parsedEndTime = new Date(endTime);

    if (Number.isNaN(parsedStartTime.getTime()) || Number.isNaN(parsedEndTime.getTime())) {
        return res.status(400).json({ error: 'startTime and endTime must be valid ISO date strings' });
    }

    try {
        const parkingSpot = await prisma.parkingSpot.findUnique({
            where: { id: parsedParkingSpotId },
        });

        if (!parkingSpot) {
            return res.status(404).json({ error: 'Parking spot not found' });
        }

        // Ellenőrizzük, hogy elfogadható-e a kérés (nincs-e ütközés)
        const overlappingBookings = await prisma.booking.findMany({
            where: {
                parkingSpotId: parsedParkingSpotId,
                // Időbeli ütközés logikája:
                // A meglévő foglalás kezdete KISEBB, mint az új vége,
                // ÉS a meglévő foglalás vége NAGYOBB, mint az új kezdete.
                OR: [
                    {
                        startTime: { lt: parsedEndTime },
                        endTime: { gt: parsedStartTime },
                    },
                ],
            },
        });

        if (overlappingBookings.length > 0) {
            return res.status(409).json({ error: 'Parking spot is already booked for the selected time period' });
        }

        const newBooking = await prisma.booking.create({
            data: {
                licensePlate,
                startTime: parsedStartTime,
                endTime: parsedEndTime,
                parkingSpotId: parsedParkingSpotId,
            },
        });

        res.status(201).json(newBooking);
    } catch (error) {
        console.error('Failed to create booking:', error);
        res.status(500).json({ error: 'Failed to create booking' });
    }
});

// 4. PUT /bookings/:id - Foglalás frissítése
router.put('/bookings/:id', async (req, res) => {
    const { id } = req.params;
    const parsedBookingId = Number(id);
    const { licensePlate, startTime, endTime, parkingSpotId } = req.body;
    const parsedParkingSpotId = parkingSpotId !== undefined ? Number(parkingSpotId) : undefined;
    const parsedStartTime = startTime ? new Date(startTime) : undefined;
    const parsedEndTime = endTime ? new Date(endTime) : undefined;

    if (!Number.isInteger(parsedBookingId) ||
        (parkingSpotId !== undefined && !Number.isInteger(parsedParkingSpotId)) ||
        (startTime !== undefined && Number.isNaN(parsedStartTime.getTime())) ||
        (endTime !== undefined && Number.isNaN(parsedEndTime.getTime()))) {
        return res.status(400).json({ error: 'Invalid booking payload' });
    }

    try {
        if (parsedParkingSpotId !== undefined) {
            const parkingSpot = await prisma.parkingSpot.findUnique({
                where: { id: parsedParkingSpotId },
            });

            if (!parkingSpot) {
                return res.status(404).json({ error: 'Parking spot not found' });
            }
        }

        const updatedBooking = await prisma.booking.update({
            where: { id: parsedBookingId },
            data: {
                licensePlate,
                startTime: parsedStartTime,
                endTime: parsedEndTime,
                parkingSpotId: parsedParkingSpotId,
            },
        });

        res.json(updatedBooking);
    } catch (error) {
        console.error('Failed to update booking:', error);
        res.status(500).json({ error: 'Failed to update booking' });
    }
});

// 5. DELETE /bookings/:id - Foglalás törlése (lemondás)
router.delete('/bookings/:id', async (req, res) => {
    const { id } = req.params;
    const parsedBookingId = Number(id);

    if (!Number.isInteger(parsedBookingId)) {
        return res.status(400).json({ error: 'Invalid booking id' });
    }

    try {
        await prisma.booking.delete({
            where: { id: parsedBookingId },
        });
        res.status(204).send(); // 204 No Content: Sikeres törlés, nincs visszatérő adat
    } catch (error) {
        console.error('Failed to delete booking:', error);
        res.status(500).json({ error: 'Failed to delete booking' });
    }
});

// 6. GET /bookings - Lekéri az összes foglalást
router.get('/bookings', async (req, res) => {
    try {
        const bookings = await prisma.booking.findMany({
            // Opcionális: Ha szeretnéd látni, hogy melyik foglalás melyik parkolóhelyhez tartozik,
            // bekapcsolhatod a reláció betöltését:
            include: { parkingSpot: true }
        });
        res.json(bookings);
    } catch (error) {
        console.error('Failed to fetch all bookings:', error);
        res.status(500).json({ error: 'Failed to fetch all bookings' });
    }
});

export default router;



