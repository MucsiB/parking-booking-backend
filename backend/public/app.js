const API_URL = '/parking';

document.addEventListener('DOMContentLoaded', () => {
    loadParkingSpots();
    loadBookings();

    const form = document.getElementById('booking-form');
    form.addEventListener('submit', handleFormSubmit);
    
    document.getElementById('cancel-btn').addEventListener('click', resetForm);
});

// 1. Load parking spots into the dropdown menu
async function loadParkingSpots() {
    try {
        const response = await fetch(`${API_URL}/spots`);
        const spots = await response.json();
        
        const select = document.getElementById('parkingSpotId');
        select.innerHTML = '<option value="">Choose a parking spot...</option>';
        
        spots.forEach(spot => {
            select.innerHTML += `<option value="${spot.id}">${spot.name} (${spot.type})</option>`;
        });
    } catch (error) {
        showMessage('Error loading parking spots.', 'error');
    }
}

// 2. Load and display bookings
async function loadBookings() {
    try {
        const response = await fetch(`${API_URL}/bookings`);
        const bookings = await response.json();
        const list = document.getElementById('bookings-list');
        list.innerHTML = '';

        if (bookings.length === 0) {
            list.innerHTML = '<p style="text-align:center;">There are no active bookings.</p>';
            return;
        }

        bookings.forEach(booking => {
            const card = document.createElement('div');
            card.className = 'booking-card';
            
            // Format dates in a user-friendly way
            const start = new Date(booking.startTime).toLocaleString('en-US');
            const end = new Date(booking.endTime).toLocaleString('en-US');

            card.innerHTML = `
                <div class="booking-info">
                    <p><strong>License Plate:</strong> ${booking.licensePlate}</p>
                    <p><strong>Parking Spot ID:</strong> ${booking.parkingSpotId}</p>
                    <p><strong>Time Range:</strong> ${start} - ${end}</p>
                </div>
                <div class="booking-actions">
                    <button class="btn warning" onclick='editBooking(${JSON.stringify(booking)})'>Edit</button>
                    <button class="btn danger" onclick="deleteBooking(${booking.id})">Delete</button>
                </div>
            `;
            list.appendChild(card);
        });
    } catch (error) {
        showMessage('Error loading bookings.', 'error');
    }
}

// 3. Form submission (create or update)
async function handleFormSubmit(e) {
    e.preventDefault();

    const bookingId = document.getElementById('bookingId').value;
    
    // Extract the form data
    const payload = {
        licensePlate: document.getElementById('licensePlate').value,
        parkingSpotId: Number(document.getElementById('parkingSpotId').value),
        startTime: new Date(document.getElementById('startTime').value).toISOString(),
        endTime: new Date(document.getElementById('endTime').value).toISOString()
    };

    try {
        let response;
        if (bookingId) {
            // If there is an ID, update (PUT)
            response = await fetch(`${API_URL}/bookings/${bookingId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        } else {
            // If there is no ID, create a new booking (POST)
            response = await fetch(`${API_URL}/bookings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'An unknown error occurred');
        }

        showMessage(bookingId ? 'Booking updated successfully!' : 'Booking created successfully!', 'success');
        resetForm();
        loadBookings();
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 4. Delete booking
async function deleteBooking(id) {
    if (!confirm('Are you sure you want to delete this booking?')) return;

    try {
        const response = await fetch(`${API_URL}/bookings/${id}`, { method: 'DELETE' });
        
        if (response.ok) {
            showMessage('Booking deleted.', 'success');
            loadBookings();
        } else {
            throw new Error('Error during deletion');
        }
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// 5. Edit button pressed (fill the form with existing data)
function editBooking(booking) {
    document.getElementById('form-title').innerText = 'Edit Booking';
    document.getElementById('bookingId').value = booking.id;
    document.getElementById('licensePlate').value = booking.licensePlate;
    document.getElementById('parkingSpotId').value = booking.parkingSpotId;
    
    // datetime-local input requires a specific format (YYYY-MM-DDThh:mm)
    document.getElementById('startTime').value = booking.startTime.substring(0, 16);
    document.getElementById('endTime').value = booking.endTime.substring(0, 16);
    
    document.getElementById('submit-btn').innerText = 'Update';
    document.getElementById('cancel-btn').style.display = 'inline-block';
    
    // Scroll to the form
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 6. Reset the form to default state
function resetForm() {
    document.getElementById('booking-form').reset();
    document.getElementById('bookingId').value = '';
    document.getElementById('form-title').innerText = 'New Booking';
    document.getElementById('submit-btn').innerText = 'Save';
    document.getElementById('cancel-btn').style.display = 'none';
}

// Helper: display messages
function showMessage(text, type) {
    const msgBox = document.getElementById('messageBox');
    msgBox.textContent = text;
    msgBox.className = `message ${type}`;
    
    // Hide the message after 3 seconds
    setTimeout(() => {
        msgBox.className = 'message';
    }, 3000);
}