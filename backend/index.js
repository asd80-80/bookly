const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// ==================== БАЗА ДАННЫХ В ПАМЯТИ ====================
let users = [
  {
    id: 1,
    name: 'Администратор',
    email: 'admin@bookly.com',
    password_hash: '$2b$10$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', // admin123
    role_id: 1,
    phone: '+79991234567',
    created_at: new Date()
  }
];

let userId = 2;
// ==============================================================

// 📍 ГЛАВНАЯ СТРАНИЦА API
app.get('/', (req, res) => {
  res.json({
    message: 'Bookly API 🚀',
    version: '1.0',
    status: 'работает',
    database: 'в памяти',
    users_count: users.length,
    test_admin: 'admin@bookly.com / admin123',
    endpoints: {
      home: 'GET /',
      register: 'POST /api/register',
      login: 'POST /api/login',
      profile: 'GET /api/me (нужен токен)',
      users: 'GET /api/users (тест)'
    }
  });
});

// 📍 РЕГИСТРАЦИЯ
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Имя, email и пароль обязательны' });
    }
    
    if (users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'Email уже используется' });
    }
    
    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);
    
    const user = {
      id: userId++,
      name,
      email,
      phone: phone || '',
      password_hash,
      role_id: 2,
      created_at: new Date()
    };
    
    users.push(user);
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role_id: user.role_id },
      process.env.JWT_SECRET || 'bookly-secret',
      { expiresIn: '7d' }
    );
    
    const { password_hash: _, ...userWithoutPassword } = user;
    
    res.status(201).json({
      success: true,
      message: 'Регистрация успешна! 🎉',
      user: userWithoutPassword,
      token
    });
    
  } catch (error) {
    console.error('Ошибка регистрации:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// 📍 ВХОД
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }
    
    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }
    
    const token = jwt.sign(
      { id: user.id, email: user.email, role_id: user.role_id },
      process.env.JWT_SECRET || 'bookly-secret',
      { expiresIn: '7d' }
    );
    
    const { password_hash, ...userWithoutPassword } = user;
    
    res.json({
      success: true,
      message: 'Вход выполнен успешно! 🔑',
      user: userWithoutPassword,
      token
    });
    
  } catch (error) {
    console.error('Ошибка входа:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// 📍 ПОЛУЧИТЬ СВОЙ ПРОФИЛЬ
app.get('/api/me', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Токен отсутствует' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'bookly-secret');
    const user = users.find(u => u.id === decoded.id);
    
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    
    const { password_hash, ...userWithoutPassword } = user;
    res.json({ user: userWithoutPassword });
    
  } catch (error) {
    res.status(401).json({ error: 'Недействительный токен' });
  }
});

// 📍 СПИСОК ПОЛЬЗОВАТЕЛЕЙ (для теста)
app.get('/api/users', (req, res) => {
  const usersWithoutPasswords = users.map(({ password_hash, ...user }) => user);
  res.json({
    users: usersWithoutPasswords,
    count: users.length
  });
});

// 📍 ПРОВЕРКА ЗДОРОВЬЯ
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    users: users.length
  });
});

// Запуск сервера
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(`🚀 BOOKLY BACKEND ЗАПУЩЕН!`);
  console.log(`📍 URL: http://localhost:${PORT}`);
  console.log('='.repeat(60));
  console.log(`👤 Тестовые пользователи:`);
  console.log(`   Админ: admin@bookly.com / admin123`);
  console.log(`   Роль: ${users[0].role_id === 1 ? 'Администратор' : 'Клиент'}`);
  console.log('='.repeat(60));
  console.log(`📊 Эндпоинты:`);
  console.log(`   GET  /           - Информация API`);
  console.log(`   POST /api/register - Регистрация`);
  console.log(`   POST /api/login    - Вход`);
  console.log(`   GET  /api/me       - Профиль (нужен токен)`);
  console.log('='.repeat(60));
});
// 📍 ДОБАВЬ ПОСЛЕ СУЩЕСТВУЮЩИХ РОУТОВ (после /api/me)

// 📍 ПОЛУЧИТЬ ВСЕ УСЛУГИ
app.get('/api/services', (req, res) => {
  // Временные тестовые услуги
  const services = [
    {
      id: 1,
      name: 'Мужская стрижка',
      description: 'Классическая мужская стрижка с укладкой',
      duration: 40,
      price: 1500,
      image_url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=400',
      category: 'Парикмахерские услуги'
    },
    {
      id: 2,
      name: 'Женская стрижка',
      description: 'Стрижка, укладка, консультация стилиста',
      duration: 60,
      price: 2500,
      image_url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w-400',
      category: 'Парикмахерские услуги'
    },
    {
      id: 3,
      name: 'Маникюр',
      description: 'Классический маникюр с покрытием гель-лаком',
      duration: 90,
      price: 1800,
      image_url: 'https://images.unsplash.com/photo-1607779097040-6b8c4ba1e23a?w=400',
      category: 'Красота и уход'
    },
    {
      id: 4,
      name: 'Массаж спины',
      description: 'Расслабляющий массаж спины 60 минут',
      duration: 60,
      price: 3000,
      image_url: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400',
      category: 'Спорт и здоровье'
    },
    {
      id: 5,
      name: 'Чистка лица',
      description: 'Профессиональная чистка лица с уходом',
      duration: 75,
      price: 2200,
      image_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400',
      category: 'Красота и уход'
    },
    {
      id: 6,
      name: 'Педикюр',
      description: 'Уход за стопами и ногтями на ногах',
      duration: 80,
      price: 2000,
      image_url: 'https://images.unsplash.com/photo-1607779097040-6b8c4ba1e23a?w=400',
      category: 'Красота и уход'
    }
  ];
  
  res.json({
    success: true,
    services,
    count: services.length
  });
});

// 📍 СОЗДАТЬ ЗАПИСЬ
app.post('/api/reservations', async (req, res) => {
  try {
    const { service_id, reservation_date, notes } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    // В реальном приложении здесь бы проверялся JWT токен
    // Пока просто имитируем успешное создание
    
    const reservation = {
      id: Date.now(),
      service_id,
      reservation_date,
      notes: notes || '',
      status: 'pending',
      created_at: new Date().toISOString(),
      user_id: 1 // Временное значение
    };
    
    console.log('📅 Новая запись:', reservation);
    
    res.status(201).json({
      success: true,
      message: 'Запись успешно создана!',
      reservation,
      reminder: 'Мы отправим напоминание за день до приема'
    });
    
  } catch (error) {
    console.error('Ошибка создания записи:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// 📍 ПОЛУЧИТЬ МОИ ЗАПИСИ
app.get('/api/my-reservations', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    // Временные тестовые записи
    const reservations = [
      {
        id: 1,
        service_name: 'Мужская стрижка',
        reservation_date: '2025-12-25T14:00:00',
        status: 'confirmed',
        price: 1500,
        duration: 40
      },
      {
        id: 2,
        service_name: 'Маникюр',
        reservation_date: '2025-12-28T16:30:00',
        status: 'pending',
        price: 1800,
        duration: 90
      }
    ];
    
    res.json({
      success: true,
      reservations,
      count: reservations.length
    });
    
  } catch (error) {
    console.error('Ошибка получения записей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.get('/api/admin/users', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    // В реальном приложении проверяли бы JWT и роль
    // Пока возвращаем тестовых пользователей
    
    const allUsers = [
      {
        id: 1,
        name: 'Администратор',
        email: 'admin@bookly.com',
        role_id: 1,
        created_at: '2025-12-01T10:00:00',
        reservations_count: 0
      },
      {
        id: 2,
        name: 'Иван Петров',
        email: 'ivan@bookly.com',
        role_id: 2,
        created_at: '2025-12-15T14:30:00',
        reservations_count: 3
      },
      {
        id: 3,
        name: 'Мария Сидорова',
        email: 'maria@bookly.com',
        role_id: 2,
        created_at: '2025-12-18T09:15:00',
        reservations_count: 1
      },
      {
        id: 4,
        name: 'Алексей Козлов',
        email: 'alex@bookly.com',
        role_id: 2,
        created_at: '2025-12-20T16:45:00',
        reservations_count: 2
      }
    ];
    
    res.json({
      success: true,
      users: allUsers,
      count: allUsers.length
    });
    
  } catch (error) {
    console.error('Ошибка получения пользователей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// 📍 ПОЛУЧИТЬ ВСЕ ЗАПИСИ (только для админа)
app.get('/api/admin/reservations', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    const allReservations = [
      {
        id: 1,
        user_name: 'Иван Петров',
        user_email: 'ivan@bookly.com',
        service_name: 'Мужская стрижка',
        reservation_date: '2025-12-25T14:00:00',
        status: 'confirmed',
        price: 1500,
        created_at: '2025-12-20T10:00:00'
      },
      {
        id: 2,
        user_name: 'Мария Сидорова',
        user_email: 'maria@bookly.com',
        service_name: 'Маникюр',
        reservation_date: '2025-12-28T16:30:00',
        status: 'pending',
        price: 1800,
        created_at: '2025-12-21T11:30:00'
      },
      {
        id: 3,
        user_name: 'Алексей Козлов',
        user_email: 'alex@bookly.com',
        service_name: 'Массаж спины',
        reservation_date: '2025-12-30T11:00:00',
        status: 'confirmed',
        price: 3000,
        created_at: '2025-12-22T09:15:00'
      }
    ];
    
    res.json({
      success: true,
      reservations: allReservations,
      count: allReservations.length
    });
    
  } catch (error) {
    console.error('Ошибка получения записей:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// 📍 СТАТИСТИКА (только для админа)
app.get('/api/admin/stats', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }
    
    const stats = {
      total_users: 4,
      total_reservations: 3,
      total_revenue: 6300,
      pending_reservations: 1,
      confirmed_reservations: 2,
      popular_service: 'Мужская стрижка',
      today_reservations: 0,
      this_week_revenue: 6300
    };
    
    res.json({
      success: true,
      stats
    });
    
  } catch (error) {
    console.error('Ошибка получения статистики:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});