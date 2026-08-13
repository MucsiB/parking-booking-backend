# ⚙️ API Reference

**Base URL:** `http://localhost:5003/parking`

---

## 🅿️ Parking Spots

### `GET /spots`

Returns a list of all parking spots.

### `GET /spots/:spotId/bookings`

Returns all bookings associated with a specific parking spot ID.

---

## 📅 Bookings

### `GET /bookings`

Returns a list of all bookings in the system.

### `POST /bookings`

Creates a new parking reservation.

- **Request Body:**

  ```json
  {
    "licensePlate": "ABC-123",
    "startTime": "2026-09-01T08:00:00Z",
    "endTime": "2026-09-01T16:00:00Z",
    "parkingSpotId": 1
  }
  ```

---

### PUT /bookings/:id

Updates an existing booking.

---

### DELETE /bookings/:id

Cancels an existing booking.
