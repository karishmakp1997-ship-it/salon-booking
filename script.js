// Services Data
const services = [
    { id: 1, name: 'Haircut', price: 500, duration: 45, img: '💇‍♀️' },
    { id: 2, name: 'Hair Color', price: 1500, duration: 120, img: '🎨' },
    { id: 3, name: 'Manicure', price: 800, duration: 60, img: '💅' },
    { id: 4, name: 'Pedicure', price: 900, duration: 75, img: '🦶' },
    { id: 5, name: 'Facial', price: 1200, duration: 90, img: '💆‍♀️' },
    { id: 6, name: 'Massage', price: 2000, duration: 60, img: '💆‍♂️' }
];

let selectedService = null, selectedDate = null, selectedTime = null;
let bookings = JSON.parse(localStorage.getItem('salonBookings')) || [];

// Show Services
function showServices() {
    document.querySelector('.hero-section').style.display = 'none';
    document.getElementById('services').style.display = 'block';
    displayServices();
}

// Display Services
function displayServices() {
    const grid = document.getElementById('service-grid');
    grid.innerHTML = services.map(service => `
        <div class="col-lg-4 col-md-6">
            <div class="service-card p-4 h-100 text-center shadow-lg" onclick="selectService(${service.id})">
                <div class="service-icon">${service.img}</div>
                <h4 class="fw-bold mb-3">${service.name}</h4>
                <h5 class="text-danger fw-bold mb-3">₹${service.price}</h5>
                <p class="text-muted">${service.duration} mins</p>
            </div>
        </div>
    `).join('');
}

// Select Service
function selectService(serviceId) {
    selectedService = services.find(s => s.id === serviceId);
    document.getElementById('services').style.display = 'none';
    document.getElementById('time-slots').style.display = 'block';
    document.getElementById('selected-service-title').textContent = selectedService.name;
    generateTimeSlots();
}

// Generate Time Slots
function generateTimeSlots() {
    const container = document.getElementById('slots-container');
    const today = new Date();
    const slots = [];
    
    for(let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        
        slots.push(`
            <div class="col-lg-3 col-md-4 col-sm-6">
                <div class="time-slot available p-3 shadow-sm" onclick="selectDate('${date.toISOString().split('T')[0]}', '${dayName}')">
                    <h6 class="fw-bold">${dayName}</h6>
                    <small class="text-muted">${date.toLocaleDateString('en-IN')}</small>
                </div>
            </div>
        `);
    }
    container.innerHTML = slots.join('');
}

// Select Date
function selectDate(date, displayDate) {
    selectedDate = date;
    document.querySelectorAll('.time-slot').forEach(slot => slot.classList.remove('active'));
    event.target.closest('.time-slot').classList.add('active');
    
    const timeSlots = generateAvailableTimes(date);
    displayTimeSlots(timeSlots);
}

// Generate Available Times
function generateAvailableTimes(date) {
    const times = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'];
    const dayBookings = bookings.filter(b => b.date === date);
    
    return times.filter(time => !dayBookings.some(b => b.time === time));
}

// Display Time Slots
function displayTimeSlots(times) {
    const container = document.getElementById('slots-container');
    container.innerHTML = times.map(time => `
        <div class="col-lg-2 col-md-3 col-sm-4">
            <div class="time-slot available p-3 shadow-sm" onclick="selectTime('${time}')">
                <h6 class="fw-bold">${time}</h6>
                <small class="text-success"><i class="fas fa-check"></i> Available</small>
            </div>
        </div>
    `).join('');
}

// Select Time
function selectTime(time) {
    selectedTime = time;
    document.querySelectorAll('.time-slot').forEach(slot => slot.classList.remove('active'));
    event.target.closest('.time-slot').classList.add('active');
    
    document.getElementById('time-slots').style.display = 'none';
    document.getElementById('booking-form-section').style.display = 'block';
    
    document.getElementById('serviceName').value = selectedService.name;
    document.getElementById('bookingDate').value = selectedDate;
    document.getElementById('bookingTime').value = selectedTime;
    document.getElementById('servicePrice').value = `₹${selectedService.price}`;
}

// Booking Form Submit
document.getElementById('bookingForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const booking = {
        id: Date.now(),
        name: document.getElementById('customerName').value,
        phone: document.getElementById('customerPhone').value,
        service: selectedService.name,
        date: selectedDate,
        time: selectedTime,
        price: selectedService.price
    };
    
    bookings.push(booking);
    localStorage.setItem('salonBookings', JSON.stringify(bookings));
    
    document.getElementById('bookingSummary').innerHTML = `
        <div class="row text-start">
            <div class="col-6"><strong>Service:</strong></div><div class="col-6">${booking.service}</div>
            <div class="col-6"><strong>Date:</strong></div><div class="col-6">${booking.date}</div>
            <div class="col-6"><strong>Time:</strong></div><div class="col-6">${booking.time}</div>
            <div class="col-6"><strong>Total:</strong></div><div class="col-6">₹${booking.price}</div>
        </div>
    `;
    
    new bootstrap.Modal(document.getElementById('successModal')).show();
});

// Reset Booking
function resetBooking() {
    document.getElementById('booking-form-section').style.display = 'none';
    document.querySelector('.hero-section').style.display = 'flex';
    bootstrap.Modal.getInstance(document.getElementById('successModal')).hide();
    document.getElementById('bookingForm').reset();
}
