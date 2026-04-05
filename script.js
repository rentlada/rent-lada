const defaultCars = [
    {
        id: 1,
        model: 'ЛАДА Приора',
        year: 2013,
        gears: 'Автомат',
        engineType: 'Бензин',
        engineVolume: 1.6,
        tires: 'Triangle',
        price: 8000,
        image: '../IMAGES/приора.png',
        licensePlate: '989ANB',
        status: 'занят'
    },
    {
        id: 2,
        model: 'ЛАДА Приора',
        year: 2013,
        gears: 'Механика',
        engineType: 'Бензин',
        engineVolume: 1.6,
        tires: 'Michelin',
        price: 8000,
        image: '../IMAGES/приора.png',
        licensePlate: '048ADG',
        status: 'занят'
    },
    {
        id: 3,
        model: 'ЛАДА Приора',
        year: 2013,
        gears: 'Автомат',
        engineType: 'Бензин',
        engineVolume: 1.6,
        tires: 'Toyo Tires',
        price: 8000,
        image: '../IMAGES/приора.png',
        licensePlate: '884AAH',
        status: 'свободен'
    },
    {
        id: 4,
        model: 'ЛАДА Приора',
        year: 2013,
        gears: 'Механика',
        engineType: 'Бензин',
        engineVolume: 1.6,
        tires: 'Pirelli',
        price: 8000,
        image: '../IMAGES/приора.png',
        licensePlate: '045AHF',
        status: 'занят'
    },
    {
        id: 5,
        model: 'ЛАДА Приора',
        year: 2013,
        gears: 'Автомат',
        engineType: 'Бензин',
        engineVolume: 1.6,
        tires: 'Yokohama',
        price: 8000,
        image: '../IMAGES/приора.png',
        licensePlate: '245ASU',
        status: 'свободен'
    }
];

const defaultContactInfo = {
    phone: '+7 777 431 8406',
    whatsapp: '77774318406'
};

let cars = [];
let bookings = [];
let currentCarBooking = null;
let contactInfo = {};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    loadCars();
    loadContactInfo();
    setupMenuToggle();
    setupModal();
    setupContactSync();
});

// Загрузить автомобили из localStorage или использовать по умолчанию
function normalizeSavedCars(carsData) {
    if (!Array.isArray(carsData) || carsData.length < defaultCars.length) return null;

    const normalizedCars = defaultCars.map(defaultCar => {
        const savedCar = carsData.find(car => car.id === defaultCar.id || car.licensePlate === defaultCar.licensePlate);
        if (!savedCar) return null;

        return {
            ...defaultCar,
            status: savedCar.status || defaultCar.status
        };
    });

    return normalizedCars.every(car => car !== null) ? normalizedCars : null;
}

function loadCars() {
    const savedCars = localStorage.getItem('cars');
    if (savedCars) {
        const parsedCars = JSON.parse(savedCars);
        const normalizedCars = normalizeSavedCars(parsedCars);
        if (normalizedCars) {
            cars = normalizedCars;
            localStorage.setItem('cars', JSON.stringify(cars));
        } else {
            cars = defaultCars;
            localStorage.setItem('cars', JSON.stringify(defaultCars));
        }
    } else {
        cars = defaultCars;
        localStorage.setItem('cars', JSON.stringify(defaultCars));
    }
    displayCars();
    setupFilters();
}

function loadContactInfo() {
    const saved = localStorage.getItem('contactInfo');
    if (saved) {
        contactInfo = JSON.parse(saved);
    } else {
        contactInfo = defaultContactInfo;
        localStorage.setItem('contactInfo', JSON.stringify(contactInfo));
    }
    updateContactLinks();
}

function updateContactLinks() {
    const phoneLink = document.getElementById('phoneLink');
    const whatsappLink = document.getElementById('whatsappLink');

    if (phoneLink) {
        phoneLink.href = `tel:${contactInfo.phone.replace(/\s+/g, '')}`;
        phoneLink.textContent = contactInfo.phone;
    }

    if (whatsappLink) {
        whatsappLink.href = `https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`;
        whatsappLink.textContent = 'Написать в WhatsApp';
    }
}

function setupContactSync() {
    window.addEventListener('storage', (event) => {
        if (event.key === 'contactInfo' && event.newValue) {
            contactInfo = JSON.parse(event.newValue);
            updateContactLinks();
        }

        if (event.key === 'cars' && event.newValue) {
            const updatedCars = JSON.parse(event.newValue);
            if (Array.isArray(updatedCars)) {
                cars = updatedCars;
                displayCars();
            }
        }

        if (event.key === 'bookings' && event.newValue) {
            bookings = JSON.parse(event.newValue);
            // Обновить отображение, если нужно
        }
    });
}

// Отобразить автомобили
function displayCars(filteredCars = cars) {
    const carsGrid = document.getElementById('carsGrid');
    carsGrid.innerHTML = '';

    filteredCars.forEach(car => {
        const carCard = document.createElement('div');
        carCard.className = 'car-card';
        carCard.innerHTML = `
            <img src="${car.image}" alt="${car.model}" class="car-image" onerror="this.src='../IMAGES/приора.png'">
            <div class="car-info">
                <h3 class="car-title">${car.model}</h3>
                <div class="car-details">
                    <span>Год: ${car.year}</span>
                    <span>Коробка: ${car.gears}</span>
                    <span>Двигатель: ${car.engineType || 'Не указан'}</span>
                    <span>Объём: ${car.engineVolume ? car.engineVolume + ' л' : 'Не указан'}</span>
                    <span>Шины: ${car.tires || 'Не указаны'}</span>
                </div>
                <div class="license-plate-image">${car.licensePlate}</div>
                <div class="car-price">${car.price} ₸/сутки</div>
                <span class="status-badge ${car.status === 'свободен' ? 'status-free' : 'status-busy'}">${car.status}</span>
                <button class="btn-book" onclick="openBookingModal(${car.id}); event.stopPropagation();">Забронировать</button>
            </div>
        `;
        carCard.addEventListener('click', () => openBookingModal(car.id));
        carsGrid.appendChild(carCard);
    });
}

// Открыть модальное окно бронирования
function openBookingModal(carId) {
    const car = cars.find(c => c.id === carId);
    if (!car) return;

    currentCarBooking = car;

    document.getElementById('carName').textContent = car.model;
    document.getElementById('carModel').textContent = car.model;
    document.getElementById('carYear').textContent = car.year;
    document.getElementById('carGears').textContent = car.gears;
    document.getElementById('carEngineType').textContent = car.engineType || 'Не указан';
    document.getElementById('carEngineVolume').textContent = car.engineVolume ? car.engineVolume + ' л' : 'Не указан';
    document.getElementById('carTires').textContent = car.tires || 'Не указаны';
    document.getElementById('carPrice').textContent = car.price;
    document.getElementById('carImage').src = car.image;

    // Сбросить форму
    document.getElementById('bookingForm').reset();
    document.getElementById('bookingForm').style.display = 'block';
    document.getElementById('bookingActions').style.display = 'none';

    updateModalContactLinks();
    document.getElementById('bookingModal').classList.add('show');
}

// Закрыть модальное окно
function closeBookingModal() {
    document.getElementById('bookingModal').classList.remove('show');
}

// Установка обработчиков модальных окон
function setupModal() {
    const modal = document.getElementById('bookingModal');
    const closeBtn = document.getElementById('closeModal');
    const bookingForm = document.getElementById('bookingForm');

    if (closeBtn) {
        closeBtn.onclick = closeBookingModal;
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', handleBookingSubmit);
    }

    window.onclick = (event) => {
        if (event.target === modal) {
            closeBookingModal();
        }
    };
}

// Обработка отправки формы бронирования
function handleBookingSubmit(e) {
    e.preventDefault();

    const formData = {
        carId: currentCarBooking.id,
        carModel: currentCarBooking.model,
        customerName: document.getElementById('customerName').value,
        customerPhone: document.getElementById('customerPhone').value,
        startDate: document.getElementById('startDate').value,
        endDate: document.getElementById('endDate').value,
        additionalInfo: document.getElementById('additionalInfo').value,
        status: 'pending',
        createdAt: new Date().toISOString()
    };

    // Сохранить бронирование
    const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
    bookings.push(formData);
    localStorage.setItem('bookings', JSON.stringify(bookings));

    // Показать сообщение об успехе и контакты
    document.getElementById('bookingForm').style.display = 'none';
    document.getElementById('bookingActions').style.display = 'block';
    document.getElementById('bookingActions').innerHTML = `
        <p style="color: var(--success-color); font-weight: bold;">Заявка отправлена! Мы свяжемся с вами в ближайшее время.</p>
        <p>Или свяжитесь с нами напрямую:</p>
        <a id="modalPhoneLink" class="btn btn-primary btn-wide" href="tel:+77774318406">Позвонить</a>
        <a id="modalWhatsappLink" class="btn btn-secondary btn-wide" href="https://wa.me/77774318406" target="_blank" rel="noreferrer">WhatsApp</a>
    `;

    updateModalContactLinks();
}

function updateModalContactLinks() {
    const modalPhoneLink = document.getElementById('modalPhoneLink');
    const modalWhatsappLink = document.getElementById('modalWhatsappLink');

    if (modalPhoneLink) {
        modalPhoneLink.href = `tel:${contactInfo.phone.replace(/\s+/g, '')}`;
    }
    if (modalWhatsappLink) {
        modalWhatsappLink.href = `https://wa.me/${contactInfo.whatsapp.replace(/\D/g, '')}`;
    }
}

// Меню на мобильных устройствах
function setupMenuToggle() {
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');

    menuToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('show');
    });

    // Закрыть меню при клике на ссылку
    document.querySelectorAll('.mobile-link').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('show');
        });
    });
}

// Фильтры автомобилей
function setupFilters() {
    const applyFiltersBtn = document.getElementById('applyFilters');
    const resetFiltersBtn = document.getElementById('resetFilters');

    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', applyFilters);
    }
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener('click', resetFilters);
    }
}

function applyFilters() {
    const gearsFilter = document.getElementById('filterGears').value;
    const engineTypeFilter = document.getElementById('filterEngineType').value;
    const priceFilter = parseInt(document.getElementById('filterPrice').value) || Infinity;
    const statusFilter = document.getElementById('filterStatus').value;

    const filteredCars = cars.filter(car => {
        return (!gearsFilter || car.gears === gearsFilter) &&
               (!engineTypeFilter || car.engineType === engineTypeFilter) &&
               (car.price <= priceFilter) &&
               (!statusFilter || car.status === statusFilter);
    });

    displayCars(filteredCars);
}

function resetFilters() {
    document.getElementById('filterGears').value = '';
    document.getElementById('filterEngineType').value = '';
    document.getElementById('filterPrice').value = '';
    document.getElementById('filterStatus').value = '';
    displayCars();
}

