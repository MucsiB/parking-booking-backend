const API_URL = '/parking';

document.addEventListener('DOMContentLoaded', () => {
    loadParkingSpots();
    loadBookings();

    const form = document.getElementById('booking-form');
    form.addEventListener('submit', handleFormSubmit);
    
    document.getElementById('cancel-btn').addEventListener('click', resetForm);
});

// 1. Parkolóhelyek betöltése a legördülő menübe
async function loadParkingSpots() {
    try {
        const response = await fetch(`${API_URL}/spots`);
        const spots = await response.json();
        
        const select = document.getElementById('parkingSpotId');
        select.innerHTML = '<option value="">Válassz parkolóhelyet...</option>';
        
        spots.forEach(spot => {
            select.innerHTML += `<option value="${spot.id}">${spot.name} (${spot.type})</option>`;
        });
    } catch (error) {
        showMessage('Hiba a parkolóhelyek betöltésekor.', 'error');
    }
}

// 2. Foglalások betöltése és listázása
async function loadBookings() {
    try {
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();
        const list = document.getElementById('bookings-list');
        list.innerHTML = '';

        if (bookings.length === 0) {
            list.innerHTML = '<p style="text-align:center;">Nincsenek aktív foglalások.</p>';
            return;
        }

        bookings.forEach(booking => {
            const card = document.createElement('div');
            card.className = 'booking-card';
            
            // Dátumok formázása olvasóbarát módon
            const start = new Date(booking.startTime).toLocaleString('hu-HU');
            const end = new Date(booking.endTime).toLocaleString('hu-HU');

            card.innerHTML = `
                <div class="booking-info">
                    <p><strong>Rendszám:</strong> ${booking.licensePlate}</p>
                    <p><strong>Parkolóhely ID:</strong> ${booking.parkingSpotId}</p>
                    <p><strong>Időtartam:</strong> ${start} - ${end}</p>
                </div>
                <div class="booking-actions">
                    <button class="btn warning" onclick='editBooking(${JSON.stringify(booking)})'>Módosítás</button>
                    <button class="btn danger" onclick="deleteBooking(${booking.id})">Törlés</button>
                </div>
            `;
            list.appendChild(card);
        });
    } catch (error) {
        showMessage('Hiba a foglalások betöltésekor.', 'error');
    }
}

// 3. Űrlap beküldése (Létrehozás vagy Frissítés)
async function handleFormSubmit(e) {
    e.preventDefault();

    const bookingId = document.getElementById('bookingId').value;
    
    // Az űrlap adatainak kinyerése
    const payload = {
        licensePlate: document.getElementById('licensePlate').value,
        parkingSpotId: Number(document.getElementById('parkingSpotId').value),
        startTime: new Date(document.getElementById('startTime').value).toISOString(),
        endTime: new Date(document.getElementById('endTime').value).toISOString()
    };

    try {
        let response;
        if (bookingId) {
            // Ha van ID, akkor MÓDOSÍTÁS (PUT)
            response = await fetch(`${API_URL}/bookings/${bookingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            // Ha nincs ID, akkor ÚJ FOGLALÁS (POST)
            response = await fetch(`${API_URL}/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Ismeretlen hiba történt');
        }

        showMessage(bookingId ? 'Foglalás sikeresen frissítve!' : 'Sikeres foglalás!', 'success');
        resetForm();
        loadBookings();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 4. Foglalás törlése
async function deleteBooking(id) {
    if (!confirm('Biztosan törölni szeretnéd ezt a foglalást?')) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${id}`, { method: 'DELETE' });
        
        if (response.ok) {
            showMessage('Foglalás törölve.', 'success');
            loadBookings();
        } else {
            throw new Error('Hiba a törlés során');
        }
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 5. Módosítás gomb megnyomása (Űrlap kitöltése a meglévő adatokkal)
function editBooking(booking) {
    document.getElementById('form-title').innerText = 'Foglalás módosítása';
    document.getElementById('bookingId').value = booking.id;
    document.getElementById('licensePlate').value = booking.licensePlate;
    document.getElementById('parkingSpotId').value = booking.parkingSpotId;
    
    // A datetime-local mező speciális formátumot vár (YYYY-MM-DDThh:mm)
    document.getElementById('startTime').value = booking.startTime.substring(0, 16);
    document.getElementById('endTime').value = booking.endTime.substring(0, 16);
    
    document.getElementById('submit-btn').innerText = 'Frissítés';
    document.getElementById('cancel-btn').style.display = 'inline-block';
    
    // Görgetés az űrlaphoz
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 6. Űrlap alaphelyzetbe állítása
function resetForm() {
    document.getElementById('booking-form').reset();
    document.getElementById('bookingId').value = '';
    document.getElementById('form-title').innerText = 'Új foglalás leadása';
    document.getElementById('submit-btn').innerText = 'Mentés';
    document.getElementById('cancel-btn').style.display = 'none';
}

// Segédfüggvény: Üzenetek megjelenítése
function showMessage(text, type) {
    const msgBox = document.getElementById('messageBox');
    msgBox.textContent = text;
    msgBox.className = `message ${type}`;
    
    // 3 másodperc múlva eltűnik az üzenet
    setTimeout(() => {
        msgBox.className = 'message';
    }, 3000);
}