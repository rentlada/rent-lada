// Пароль администратора
const ADMIN_PASSWORD = 'admin_lada';

let cars = [];
let bookings = [];
let editingCarId = null;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn');
    
    if (isLoggedIn === 'true') {
        showAdminPanel();
    } else {
        showLoginForm();
    }

    setupLoginForm();
    setupAdminPanel();
});

// Установка обработчика формы входа
function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            authenticate();
        });
    }
}

// Аутентификация администратора
function authenticate() {
    const password = document.getElementById('adminPassword').value;
    const errorMessage = document.getElementById('errorMessage');

    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem('adminLoggedIn', 'true');
        showAdminPanel();
    } else {
        errorMessage.textContent = 'Неверный пароль. Попробуйте снова.';
        errorMessage.classList.add('show');
        document.getElementById('adminPassword').value = '';

        // Скрыть сообщение об ошибке через 5 секунд
        setTimeout(() => {
            errorMessage.classList.remove('show');
        }, 5000);
    }
}

// Показать форму входа
function showLoginForm() {
    document.getElementById('loginContainer').style.display = 'flex';
    document.getElementById('adminPanel').style.display = 'none';
}

// Показать админ-панель
function showAdminPanel() {
    document.getElementById('loginContainer').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';

    loadCars();
    loadBookings();
    loadContactInfo();
    loadSettings();
    displayCarsTable();
    displayBookingsTable();
    updateStats();
    applySettings();
}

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

function toggleCarStatus(carId) {
    const car = cars.find(c => c.id === carId);
    if (!car) return;

    car.status = car.status === 'свободен' ? 'занят' : 'свободен';
    localStorage.setItem('cars', JSON.stringify(cars));
    displayCarsTable();
}


const defaultContactInfo = {
    phone: '+7 777 431 8406',
    whatsapp: '77774318406'
};

let contactInfo = {};

// Загрузить автомобили из localStorage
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
}

// Загрузить бронирования из localStorage
function loadBookings() {
    const savedBookings = localStorage.getItem('bookings');
    if (savedBookings) {
        bookings = JSON.parse(savedBookings);
    }
}

function loadContactInfo() {
    const saved = localStorage.getItem('contactInfo');
    if (saved) {
        contactInfo = JSON.parse(saved);
    } else {
        contactInfo = defaultContactInfo;
        localStorage.setItem('contactInfo', JSON.stringify(contactInfo));
    }
    updateAdminContactForm();
}

function updateAdminContactForm() {
    const phoneInput = document.getElementById('adminPhoneInput');
    const whatsappInput = document.getElementById('adminWhatsappInput');

    if (phoneInput) {
        phoneInput.value = contactInfo.phone;
    }
    if (whatsappInput) {
        whatsappInput.value = contactInfo.whatsapp;
    }
}

function saveContactInfo() {
    const phoneValue = document.getElementById('adminPhoneInput').value.trim();
    const whatsappValue = document.getElementById('adminWhatsappInput').value.trim().replace(/\D/g, '');

    if (!phoneValue || !whatsappValue) {
        alert('Введите телефон и WhatsApp.');
        return;
    }

    contactInfo = {
        phone: phoneValue,
        whatsapp: whatsappValue
    };

    localStorage.setItem('contactInfo', JSON.stringify(contactInfo));
    updateAdminContactForm();
    alert('Контакты сохранены.');
}

function setupContactSync() {
    window.addEventListener('storage', (event) => {
        if (event.key === 'contactInfo' && event.newValue) {
            contactInfo = JSON.parse(event.newValue);
            updateAdminContactForm();
        }

        if (event.key === 'cars' && event.newValue) {
            const updatedCars = JSON.parse(event.newValue);
            if (Array.isArray(updatedCars)) {
                cars = updatedCars;
                displayCarsTable();
                updateStats();
            }
        }

        if (event.key === 'bookings' && event.newValue) {
            bookings = JSON.parse(event.newValue);
            displayBookingsTable();
            updateStats();
        }
    });
}

// Отобразить таблицу автомобилей
function displayCarsTable() {
    const tableBody = document.getElementById('carsTableBody');
    tableBody.innerHTML = '';

    cars.forEach(car => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${car.id}</td>
            <td>${car.model}</td>
            <td>${car.year}</td>
            <td>${car.gears}</td>
            <td>${car.engineType || 'N/A'} ${car.engineVolume ? car.engineVolume + 'л' : ''}</td>
            <td>${car.price}</td>
            <td><strong>${car.licensePlate || 'N/A'}</strong></td>
            <td><span class="status-badge ${car.status === 'свободен' ? 'status-free' : 'status-busy'}">${car.status}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-small btn-secondary" onclick="toggleCarStatus(${car.id})">Сменить статус</button>
                    <button class="btn-small btn-edit" onclick="editCar(${car.id})">Изменить</button>
                    <button class="btn-small btn-delete" onclick="deleteCar(${car.id})">Удалить</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Открыть модальное окно добавления/редактирования авто
function openCarModal(carId = null) {
    const modal = document.getElementById('carModal');
    const title = document.getElementById('carModalTitle');
    const form = document.getElementById('carForm');

    form.reset();
    editingCarId = carId;

    if (carId) {
        const car = cars.find(c => c.id === carId);
        title.textContent = 'Изменить автомобиль';
        document.getElementById('carModelInput').value = car.model;
        document.getElementById('carYearInput').value = car.year;
        document.getElementById('carGearsInput').value = car.gears;
        document.getElementById('carEngineTypeInput').value = car.engineType || '';
        document.getElementById('carEngineVolumeInput').value = car.engineVolume || '';
        document.getElementById('carTiresInput').value = car.tires || '';
        document.getElementById('carPriceInput').value = car.price;
        document.getElementById('carImageInput').value = car.image;
        document.getElementById('carPlateInput').value = car.licensePlate || '';
    } else {
        title.textContent = 'Добавить автомобиль';
    }

    modal.classList.add('show');
}

// Закрыть модальное окно авто
function closeCarModal() {
    document.getElementById('carModal').classList.remove('show');
}

// Редактировать авто
function editCar(carId) {
    openCarModal(carId);
}

// Удалить авто
function deleteCar(carId) {
    if (confirm('Вы уверены, что хотите удалить этот автомобиль?')) {
        cars = cars.filter(c => c.id !== carId);
        localStorage.setItem('cars', JSON.stringify(cars));
        displayCarsTable();
        updateStats();
    }
}

// Сохранить авто
function saveCarForm() {
    const form = document.getElementById('carForm');
    
    if (!form.checkValidity()) {
        alert('Пожалуйста, заполните все обязательные поля');
        return;
    }

    const carData = {
        model: document.getElementById('carModelInput').value,
        year: parseInt(document.getElementById('carYearInput').value),
        gears: document.getElementById('carGearsInput').value,
        engineType: document.getElementById('carEngineTypeInput').value,
        engineVolume: parseFloat(document.getElementById('carEngineVolumeInput').value) || null,
        tires: document.getElementById('carTiresInput').value,
        price: parseInt(document.getElementById('carPriceInput').value),
        image: document.getElementById('carImageInput').value || '../IMAGES/приора.png',
        licensePlate: document.getElementById('carPlateInput').value.toUpperCase()
    };

    if (editingCarId) {
        // Редактирование существующего авто
        const carIndex = cars.findIndex(c => c.id === editingCarId);
        cars[carIndex] = { ...cars[carIndex], ...carData };
    } else {
        // Добавление нового авто
        const newId = Math.max(...cars.map(c => c.id), 0) + 1;
        cars.push({ id: newId, ...carData });
    }

    localStorage.setItem('cars', JSON.stringify(cars));
    displayCarsTable();
    updateStats();
    closeCarModal();
    alert('Автомобиль успешно сохранен!');
}

// Отобразить таблицу бронирований
function displayBookingsTable() {
    const tableBody = document.getElementById('bookingsTableBody');
    const filterValue = document.getElementById('bookingFilter')?.value || '';

    tableBody.innerHTML = '';

    let filteredBookings = bookings;
    if (filterValue) {
        filteredBookings = bookings.filter(b => b.status === filterValue);
    }

    filteredBookings.forEach(booking => {
        const row = document.createElement('tr');
        const startDate = new Date(booking.startDate).toLocaleDateString('ru-RU');
        const endDate = new Date(booking.endDate).toLocaleDateString('ru-RU');

        row.innerHTML = `
            <td>${booking.id}</td>
            <td>${booking.clientName}</td>
            <td>${booking.carName}</td>
            <td>${startDate}</td>
            <td>${endDate}</td>
            <td>${booking.totalPrice.toLocaleString('ru-RU')} ₸</td>
            <td>
                <span class="booking-status status-${booking.status}">
                    ${getStatusText(booking.status)}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn-small btn-edit" onclick="viewBookingDetails(${booking.id})">Просмотр</button>
                    <button class="btn-small btn-delete" onclick="deleteBooking(${booking.id})">Удалить</button>
                </div>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Получить текст статуса
function getStatusText(status) {
    const statusMap = {
        'pending': 'В ожидании',
        'confirmed': 'Подтверждено',
        'cancelled': 'Отменено'
    };
    return statusMap[status] || status;
}

// Просмотр деталей бронирования
function viewBookingDetails(bookingId) {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    const modal = document.getElementById('bookingDetailsModal');
    const content = document.getElementById('bookingDetailsContent');

    const startDate = new Date(booking.startDate).toLocaleDateString('ru-RU');
    const endDate = new Date(booking.endDate).toLocaleDateString('ru-RU');

    content.innerHTML = `
        <div class="booking-details">
            <p><strong>ID Бронирования:</strong> <span>${booking.id}</span></p>
            <p><strong>Имя клиента:</strong> <span>${booking.clientName}</span></p>
            <p><strong>Телефон:</strong> <span>${booking.clientPhone}</span></p>
            <p><strong>Email:</strong> <span>${booking.clientEmail}</span></p>
            <p><strong>Автомобиль:</strong> <span>${booking.carName}</span></p>
            <p><strong>Дата начала:</strong> <span>${startDate}</span></p>
            <p><strong>Дата окончания:</strong> <span>${endDate}</span></p>
            <p><strong>Сумма бронирования:</strong> <span>${booking.totalPrice.toLocaleString('ru-RU')} ₸</span></p>
            <p><strong>Статус:</strong> <span class="booking-status status-${booking.status}">${getStatusText(booking.status)}</span></p>
            <p><strong>Примечания:</strong> <span>${booking.comments || 'Нет'}</span></p>
            <p><strong>Создано:</strong> <span>${new Date(booking.createdAt).toLocaleString('ru-RU')}</span></p>
            <hr>
            <div style="margin-top: 20px;">
                <button class="btn-small btn-edit" onclick="updateBookingStatus(${booking.id}, 'confirmed')">✓ Подтвердить</button>
                <button class="btn-small btn-delete" onclick="updateBookingStatus(${booking.id}, 'cancelled')" style="margin-left: 10px;">✗ Отменить</button>
            </div>
        </div>
    `;

    modal.classList.add('show');
}

// Обновить статус бронирования
function updateBookingStatus(bookingId, newStatus) {
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) {
        booking.status = newStatus;
        localStorage.setItem('bookings', JSON.stringify(bookings));
        displayBookingsTable();
        updateStats();
        closeBookingDetailsModal();
        alert(`Статус бронирования изменен на ${getStatusText(newStatus)}`);
    }
}

// Закрыть деталь бронирования
function closeBookingDetailsModal() {
    document.getElementById('bookingDetailsModal').classList.remove('show');
}

// Удалить бронирование
function deleteBooking(bookingId) {
    if (confirm('Вы уверены, что хотите удалить это бронирование?')) {
        bookings = bookings.filter(b => b.id !== bookingId);
        localStorage.setItem('bookings', JSON.stringify(bookings));
        displayBookingsTable();
        updateStats();
    }
}

// Обновить статистику
function updateStats() {
    document.getElementById('totalCars').textContent = cars.length;

    const activeBookings = bookings.filter(b => {
        const endDate = new Date(b.endDate);
        return endDate >= new Date() && b.status !== 'cancelled';
    }).length;
    document.getElementById('activeBookings').textContent = activeBookings;

    const totalRevenue = bookings
        .filter(b => b.status === 'confirmed' || b.status === 'pending')
        .reduce((sum, b) => sum + b.totalPrice, 0);
    document.getElementById('totalRevenue').textContent = totalRevenue.toLocaleString('ru-RU') + ' ₸';

    const completedBookings = bookings.filter(b => {
        const endDate = new Date(b.endDate);
        return endDate < new Date();
    }).length;
    document.getElementById('completedBookings').textContent = completedBookings;
}

// Выход из админ-панели
function logout() {
    sessionStorage.removeItem('adminLoggedIn');
    showLoginForm();
    document.getElementById('adminPassword').value = '';
}

// Установка обработчиков админ-панели
function setupAdminPanel() {
    // Кнопка добавления авто
    const addCarBtn = document.getElementById('addCarBtn');
    if (addCarBtn) {
        addCarBtn.addEventListener('click', () => openCarModal());
    }

    // Закрытие модали авто
    const closeCarModal = document.getElementById('closeCarModal');
    if (closeCarModal) {
        closeCarModal.addEventListener('click', closeCarModal);
    }

    // Сохранение формы авто
    const carForm = document.getElementById('carForm');
    if (carForm) {
        carForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveCarForm();
        });
    }

    // Табуляция
    const navBtns = document.querySelectorAll('.admin-nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.target.getAttribute('data-tab');
            switchTab(tabName);
        });
    });

    // Фильтр бронирований
    const bookingFilter = document.getElementById('bookingFilter');
    if (bookingFilter) {
        bookingFilter.addEventListener('change', displayBookingsTable);
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            saveContactInfo();
        });
    }

    // Выход
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }

    // Закрытие модала деталей бронирования
    const closeBookingModal = document.getElementById('closeBookingModal');
    if (closeBookingModal) {
        closeBookingModal.addEventListener('click', closeBookingDetailsModal);
    }

    setupContactSync();

    // Закрытие модала при клике вне его
    window.addEventListener('click', (e) => {
        const carModal = document.getElementById('carModal');
        const bookingModal = document.getElementById('bookingDetailsModal');

        if (e.target === carModal) {
            carModal.classList.remove('show');
        }
        if (e.target === bookingModal) {
            bookingModal.classList.remove('show');
        }
    });
}

// Переключение табуляции
function switchTab(tabName) {
    // Скрыть все табуляции
    document.querySelectorAll('.admin-tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Показать выбранную табуляцию
    document.getElementById(`${tabName}-tab`).classList.add('active');

    // Обновить активную кнопку навигации
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // Обновить данные при переключении
    if (tabName === 'bookings') {
        loadBookings();
        displayBookingsTable();
    } else if (tabName === 'stats') {
        updateStats();
    } else if (tabName === 'settings') {
        loadSettings();
    }
}

// Настройки
let settings = {
    language: 'ru',
    currency: 'KZT',
    timezone: 'Asia/Almaty',
    theme: 'light',
    primaryColor: '#2563eb',
    companyName: 'ЛАДА Аренда',
    defaultPrice: 8000,
    maxBookingDays: 30,
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true
};

// Переводы
const translations = {
    ru: {
        'cars': '🚗 Автомобили',
        'bookings': '📋 Бронирования',
        'stats': '📊 Статистика',
        'settings': '⚙️ Настройки',
        'contacts': '📱 Контакты',
        'addCar': '+ Добавить автомобиль',
        'editCar': 'Изменить',
        'deleteCar': 'Удалить',
        'save': 'Сохранить',
        'cancel': 'Отмена',
        'settingsSaved': 'Настройки сохранены!',
        'resetConfirm': 'Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?',
        'resetSuccess': 'Настройки сброшены к значениям по умолчанию!'
    },
    en: {
        'cars': '🚗 Cars',
        'bookings': '📋 Bookings',
        'stats': '📊 Statistics',
        'settings': '⚙️ Settings',
        'contacts': '📱 Contacts',
        'addCar': '+ Add Car',
        'editCar': 'Edit',
        'deleteCar': 'Delete',
        'save': 'Save',
        'cancel': 'Cancel',
        'settingsSaved': 'Settings saved!',
        'resetConfirm': 'Are you sure you want to reset all settings to default values?',
        'resetSuccess': 'Settings reset to default values!'
    }
};

function applyLanguage(lang) {
    const t = translations[lang] || translations.ru;

    // Обновить текст кнопок навигации
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
        const tab = btn.getAttribute('data-tab');
        if (t[tab]) {
            btn.textContent = t[tab];
        }
    });

    // Обновить заголовки и кнопки
    const addCarBtn = document.getElementById('addCarBtn');
    if (addCarBtn && t.addCar) {
        addCarBtn.textContent = t.addCar;
    }
}

function loadSettings() {
    // Загрузить настройки из localStorage
    const savedSettings = localStorage.getItem('settings');
    if (savedSettings) {
        settings = { ...settings, ...JSON.parse(savedSettings) };
    }

    // Заполнить форму
    document.getElementById('languageSelect').value = settings.language;
    document.getElementById('currencySelect').value = settings.currency;
    document.getElementById('timezoneSelect').value = settings.timezone;
    document.getElementById('themeSelect').value = settings.theme;
    document.getElementById('primaryColorInput').value = settings.primaryColor;
    document.getElementById('companyNameInput').value = settings.companyName;
    document.getElementById('defaultPriceInput').value = settings.defaultPrice;
    document.getElementById('maxBookingDaysInput').value = settings.maxBookingDays;
    document.getElementById('emailNotifications').checked = settings.emailNotifications;
    document.getElementById('smsNotifications').checked = settings.smsNotifications;
    document.getElementById('pushNotifications').checked = settings.pushNotifications;

    // Настроить обработчики
    setupSettingsHandlers();
}

function setupSettingsHandlers() {
    const settingsForm = document.getElementById('settingsForm');
    const resetBtn = document.getElementById('resetSettingsBtn');

    if (settingsForm) {
        settingsForm.addEventListener('submit', saveSettings);
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', resetSettings);
    }

    // Обработчик изменения цвета в реальном времени
    const primaryColorInput = document.getElementById('primaryColorInput');
    if (primaryColorInput) {
        primaryColorInput.addEventListener('input', (e) => {
            document.documentElement.style.setProperty('--primary-color', e.target.value);
        });
    }
}

function saveSettings(e) {
    e.preventDefault();

    // Собрать данные из формы
    const newSettings = {
        language: document.getElementById('languageSelect').value,
        currency: document.getElementById('currencySelect').value,
        timezone: document.getElementById('timezoneSelect').value,
        theme: document.getElementById('themeSelect').value,
        primaryColor: document.getElementById('primaryColorInput').value,
        companyName: document.getElementById('companyNameInput').value,
        defaultPrice: parseInt(document.getElementById('defaultPriceInput').value),
        maxBookingDays: parseInt(document.getElementById('maxBookingDaysInput').value),
        emailNotifications: document.getElementById('emailNotifications').checked,
        smsNotifications: document.getElementById('smsNotifications').checked,
        pushNotifications: document.getElementById('pushNotifications').checked
    };

    // Сохранить в localStorage
    localStorage.setItem('settings', JSON.stringify(newSettings));
    settings = newSettings;

    // Применить настройки
    applySettings();

    const t = translations[settings.language] || translations.ru;
    alert(t.settingsSaved || 'Настройки сохранены!');
}

function resetSettings() {
    const t = translations[settings.language] || translations.ru;
    if (confirm(t.resetConfirm || 'Вы уверены, что хотите сбросить все настройки к значениям по умолчанию?')) {
        localStorage.removeItem('settings');
        settings = {
            language: 'ru',
            currency: 'KZT',
            timezone: 'Asia/Almaty',
            theme: 'light',
            primaryColor: '#2563eb',
            companyName: 'ЛАДА Аренда',
            defaultPrice: 8000,
            maxBookingDays: 30,
            emailNotifications: true,
            smsNotifications: false,
            pushNotifications: true
        };
        loadSettings();
        applySettings();
        alert(t.resetSuccess || 'Настройки сброшены к значениям по умолчанию!');
    }
}

function applySettings() {
    // Применить тему
    document.documentElement.setAttribute('data-theme', settings.theme);

    // Применить основной цвет
    document.documentElement.style.setProperty('--primary-color', settings.primaryColor);

    // Обновить название компании в заголовке
    const companyNameElements = document.querySelectorAll('.logo-text');
    companyNameElements.forEach(el => el.textContent = settings.companyName);

    // Применить язык
    applyLanguage(settings.language);

    // Обновить валюту в интерфейсе (это требует перезагрузки страницы для полного применения)
    if (settings.currency !== 'KZT') {
        // Для демонстрации - можно добавить логику смены валюты
        console.log('Валюта изменена на:', settings.currency);
    }
}
