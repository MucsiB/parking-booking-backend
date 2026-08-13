# System Design

## 1. High-Level Architecture

The system follows a standard client-server architecture, built as a RESTful API.

- **Backend:** Node.js with Express.js.
- **Database:** PostgreSQL.
- **ORM:** Prisma.

## 2. Infrastructure (Docker)

The entire application is containerized using **Docker Compose**. It consists of two isolated containers:

1. **db:** Runs the PostgreSQL database.
2. **backend:** Runs the Node.js API.

## 3. Database Schema

The database consists of two main models with a One-to-Many relationship:

- **ParkingSpot**
  - `id` (Auto-increment Int): Primary key.
  - `name` (String): Identifier for the spot (e.g., "Spot-1").
  - `type` (String): Defaults to "standard" (leaves room for future expansion, like EV or disabled spots).
- **Booking**
  - `id` (Auto-increment Int): Primary key.
  - `licensePlate` (String): The vehicle's license plate.
  - `startTime` (DateTime): Start of the reservation.
  - `endTime` (DateTime): End of the reservation.
  - `parkingSpotId` (Int): Foreign key linking to the ParkingSpot.
