const express = require('express');
const app = express();
const PORT = 3000;

// --- Мидлвары ---
// Встроенный мидлвар для парсинга JSON тела запроса
app.use(express.json());

// Простой мидлвар для логирования запросов (чтобы студенты видели, что запрос дошел)
app.use((req, res, next) => {
    console.log(`${new Date().toLocaleTimeString()} - ${req.method} ${req.url}`);
    next();
});

// --- База данных (в памяти) ---
// Не настоящая БД, но для темы занятия идеально
let devices = [
    { id: 1, name: 'Лампочка в гостиной', type: 'light', status: 'off', power: 60 },
    { id: 2, name: 'Умная розетка на кухне', type: 'socket', status: 'on', power: 150 },
    { id: 3, name: 'Термостат', type: 'thermostat', status: 'off', temperature: 22 },
    { id: 4, name: 'Робот-пылесос', type: 'vacuum', status: 'on', battery: 85 },
];

let users = [
    { id: 1, username: 'admin', role: 'owner' },
    { id: 2, username: 'guest', role: 'viewer' },
];

// --- 6 ЕНДПОИНТОВ ДЛЯ ТЕСТИРОВАНИЯ В POSTMAN ---

// 1. GET - Получить список всех устройств (с фильтрацией по query параметрам)
// Тест в Postman: GET http://localhost:3000/api/devices?type=light
app.get('/api/devices', (req, res) => {
    const { type, status } = req.query;
    let filteredDevices = devices;

    if (type) {
        filteredDevices = filteredDevices.filter(d => d.type === type);
    }
    if (status) {
        filteredDevices = filteredDevices.filter(d => d.status === status);
    }

    res.json(filteredDevices);
});

// 2. GET - Получить одно устройство по ID
// Тест в Postman: GET http://localhost:3000/api/devices/3
app.get('/api/devices/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const device = devices.find(d => d.id === id);

    if (!device) {
        return res.status(404).json({ message: 'Устройство не найдено' });
    }
    res.json(device);
});

// 3. POST - Создать новое устройство
// Тест в Postman: POST http://localhost:3000/api/devices
// Body (raw JSON):
// {
//     "name": "Умная колонка",
//     "type": "speaker",
//     "status": "off",
//     "volume": 30
// }
app.post('/api/devices', (req, res) => {
    const { name, type, status, ...rest } = req.body;

    // Простейшая валидация
    if (!name || !type) {
        return res.status(400).json({ message: 'Поля "name" и "type" обязательны' });
    }

    const newDevice = {
        id: devices.length > 0 ? Math.max(...devices.map(d => d.id)) + 1 : 1,
        name,
        type,
        status: status || 'off', // Статус по умолчанию
        ...rest // Добавляем все остальные поля (мощность, батарея и т.д.)
    };

    devices.push(newDevice);
    res.status(201).json(newDevice);
});

// 4. PUT - Полностью обновить устройство (заменить)
// Тест в Postman: PUT http://localhost:3000/api/devices/1
// Body (raw JSON):
// {
//     "name": "Лампочка (обновлена)",
//     "type": "light",
//     "status": "on",
//     "power": 100
// }
app.put('/api/devices/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const { name, type, status, ...rest } = req.body;
    const index = devices.findIndex(d => d.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Устройство не найдено' });
    }

    // PUT требует все поля
    if (!name || !type || !status) {
        return res.status(400).json({ message: 'Для PUT нужны поля: name, type, status' });
    }

    const updatedDevice = {
        id: id,
        name,
        type,
        status,
        ...rest
    };

    devices[index] = updatedDevice;
    res.json(updatedDevice);
});

// 5. PATCH - Частично обновить устройство (например, включить/выключить)
// Тест в Postman: PATCH http://localhost:3000/api/devices/2
// Body (raw JSON): { "status": "off" }
app.patch('/api/devices/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const device = devices.find(d => d.id === id);

    if (!device) {
        return res.status(404).json({ message: 'Устройство не найдено' });
    }

    // Разрешаем обновлять только определенные поля
    const allowedUpdates = ['name', 'status', 'power', 'temperature', 'battery', 'volume'];
    const updates = req.body;

    for (let key in updates) {
        if (allowedUpdates.includes(key)) {
            device[key] = updates[key];
        }
    }

    res.json(device);
});

// 6. DELETE - Удалить устройство
// Тест в Postman: DELETE http://localhost:3000/api/devices/4
app.delete('/api/devices/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = devices.findIndex(d => d.id === id);

    if (index === -1) {
        return res.status(404).json({ message: 'Устройство не найдено' });
    }

    const deletedDevice = devices.splice(index, 1);
    // res.status(204).send(); // Обычно так, но для наглядности вернем удаленный объект
    res.json({ message: 'Устройство удалено', device: deletedDevice[0] });
});

// --- Дополнительный ендпоинт для демонстрации заголовков и кодов ошибок ---
app.get('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const user = users.find(u => u.id === id);

    if (!user) {
        // Демонстрация кастомного сообщения об ошибке
        return res.status(404).json({ 
            error: 'UserNotFound',
            message: 'Пользователь с таким ID не найден' 
        });
    }

    // Демонстрация установки своих заголовков
    res.setHeader('X-User-Role', user.role);
    res.json(user);
});

// --- Запуск сервера ---
app.listen(PORT, () => {
    console.log(`🚀 Сервер умного дома запущен на http://localhost:${PORT}`);
    console.log('📡 Доступные ендпоинты:');
    console.log(`   GET    ${PORT}/api/devices`);
    console.log(`   GET    ${PORT}/api/devices/:id`);
    console.log(`   POST   ${PORT}/api/devices`);
    console.log(`   PUT    ${PORT}/api/devices/:id`);
    console.log(`   PATCH  ${PORT}/api/devices/:id`);
    console.log(`   DELETE ${PORT}/api/devices/:id`);
    console.log('---');
    console.log('💡 Примеры запросов смотри в комментариях в файле server.js');
});