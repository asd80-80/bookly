import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [page, setPage] = useState('home'); // home, login, register, profile
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Добавляем состояния для услуг и бронирований
  const [services, setServices] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [bookingData, setBookingData] = useState({
    service_id: '',
    reservation_date: '',
    reservation_time: '10:00',
    notes: ''
  });
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');

  const loadServices = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/services');
      const data = await response.json();
      if (data.success) {
        setServices(data.services);
      }
    } catch (error) {
      console.error('Ошибка загрузки услуг:', error);
    }
  };

  useEffect(() => {
    if (page === 'services') {
      loadServices();
    }
  }, [page]);

  // Обработчик регистрации
  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка регистрации');
      }

      // Сохраняем данные
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setPage('profile');
      setFormData({ name: '', email: '', password: '', phone: '' });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Обработчик входа
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка входа');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      setUser(data.user);
      setPage('profile');
      setFormData({ name: '', email: '', password: '', phone: '' });

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Выход
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setPage('home');
    setFormData({ name: '', email: '', password: '', phone: '' });
  };

  // Рендер страницы логина
  const renderLoginPage = () => {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <h2>Вход в Bookly</h2>
          <p>Войдите в свой аккаунт</p>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <input
                type="password"
                placeholder="Пароль"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
              />
            </div>
            
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>
          
          <p className="auth-link">
            Нет аккаунта? <button onClick={() => setPage('register')} className="link-btn">
              Зарегистрироваться
            </button>
          </p>
          
          <div className="test-credentials">
            <p><strong>Тестовый пользователь:</strong></p>
            <p>Email: admin@bookly.com</p>
            <p>Пароль: admin123</p>
          </div>
        </div>
      </div>
    );
  };

  // Рендер страницы регистрации
  const renderRegisterPage = () => {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <h2>Регистрация в Bookly</h2>
          <p>Создайте аккаунт для записи на услуги</p>
          
          {error && <div className="error-message">{error}</div>}
          
          <form onSubmit={handleRegister}>
            <div className="form-group">
              <input
                type="text"
                placeholder="Имя"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                required
              />
            </div>
            
            <div className="form-group">
              <input
                type="tel"
                placeholder="Телефон (необязательно)"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            
            <div className="form-group">
              <input
                type="password"
                placeholder="Пароль"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
                required
              />
            </div>
            
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
          </form>
          
          <p className="auth-link">
            Уже есть аккаунт? <button onClick={() => setPage('login')} className="link-btn">
              Войти
            </button>
          </p>
        </div>
      </div>
    );
  };

  // Рендер страницы услуг
  const renderServicesPage = () => {
    return (
      <div className="services-page">
        <div className="services-header">
          <h1>Наши услуги</h1>
          <p>Выберите услугу и запишитесь в удобное время</p>
        </div>
        
        <div className="services-grid">
          {services.length > 0 ? (
            services.map(service => (
              <div key={service.id} className="service-card">
                <div 
                  className="service-image"
                  style={{ backgroundImage: `url(${service.image_url})` }}
                />
                
                <div className="service-content">
                  <h3>{service.name}</h3>
                  <p className="service-category">{service.category}</p>
                  <p className="service-description">{service.description}</p>
                  
                  <div className="service-details">
                    <div className="service-detail">
                      <span className="detail-label">⏱️ Длительность:</span>
                      <span className="detail-value">{service.duration} мин</span>
                    </div>
                    <div className="service-detail">
                      <span className="detail-label">💰 Стоимость:</span>
                      <span className="detail-value">{service.price.toLocaleString()} ₽</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setPage('booking')}
                    className="btn-primary service-book-btn"
                  >
                    Записаться
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="loading-text">Загрузка услуг...</p>
          )}
        </div>
      </div>
    );
  };

  // Рендер страницы профиля
  const renderProfilePage = () => {
    return (
      <div className="profile-page">
        <h1>Личный кабинет</h1>
        <div className="profile-card">
          <div className="profile-info">
            <h2>{user.name}</h2>
            <p><strong>Email:</strong> {user.email}</p>
            <p><strong>Телефон:</strong> {user.phone || 'Не указан'}</p>
            <p><strong>Роль:</strong> {user.role_id === 1 ? 'Администратор' : 'Клиент'}</p>
            <p><strong>Дата регистрации:</strong> {new Date(user.created_at).toLocaleDateString('ru-RU')}</p>
          </div>
          
          <div className="profile-actions">
            <button onClick={() => setPage('home')} className="btn-primary">
              На главную
            </button>
            <button onClick={handleLogout} className="btn-outline">
              Выйти
            </button>
          </div>
        </div>

        {user.role_id === 1 && (
          <div className="admin-panel">
            <h2>Панель администратора</h2>
            <div className="admin-grid">
              <div className="admin-card">
                <h3>Управление пользователями</h3>
                <p>Просмотр и управление всеми пользователями системы</p>
                <button className="btn-primary" disabled>
                {user.role_id === 1 && (
  <div className="admin-panel">
    <h2>Панель администратора</h2>
    <div className="admin-grid">
      <div className="admin-card">
        <h3>Управление пользователями</h3>
        <p>Просмотр и управление всеми пользователями системы</p>
        <button 
          onClick={() => setPage('admin')} 
          className="btn-primary"
        >
          Перейти в админку
        </button>
      </div>

    </div>
  </div>
)}
                  Скоро будет
                </button>
              </div>
              <div className="admin-card">
                <h3>Управление услугами</h3>
                <p>Добавление, редактирование и удаление услуг</p>
                <button className="btn-primary" disabled>
                  Скоро будет
                </button>
              </div>
              <div className="admin-card">
                <h3>Просмотр записей</h3>
                <p>Просмотр и управление всеми записями клиентов</p>
                <button className="btn-primary" disabled>
                  Скоро будет
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Обработчик бронирования
  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');

    if (!user) {
      setBookingError('Для записи необходимо войти в систему');
      setPage('login');
      return;
    }

    const token = localStorage.getItem('token');
    
    if (!token) {
      setBookingError('Требуется авторизация');
      setPage('login');
      return;
    }

    // Объединяем дату и время
    const fullDateTime = `${bookingData.reservation_date}T${bookingData.reservation_time}:00`;

    try {
      const response = await fetch('http://localhost:3000/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          service_id: 1, // Временное значение
          reservation_date: fullDateTime,
          notes: bookingData.notes
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Ошибка создания записи');
      }

      setBookingSuccess('Запись успешно создана! Мы отправим подтверждение на email.');
      setBookingData({
        service_id: '',
        reservation_date: '',
        reservation_time: '10:00',
        notes: ''
      });

      // Через 3 секунды переходим в личный кабинет
      setTimeout(() => {
        setPage('profile');
      }, 3000);

    } catch (err) {
      setBookingError(err.message);
    }
  };

  // Рендер страницы бронирования
  const renderBookingPage = () => {
    return (
      <div className="booking-page">
        <div className="booking-container">
          <h2>Запись на услугу</h2>
          <p>Выберите удобное время для записи</p>
          
          {bookingError && <div className="error-message">{bookingError}</div>}
          {bookingSuccess && <div className="success-message">{bookingSuccess}</div>}
          
          <form onSubmit={handleBookingSubmit}>
            <div className="form-group">
              <label>Дата записи</label>
              <input
                type="date"
                value={bookingData.reservation_date}
                onChange={(e) => setBookingData({...bookingData, reservation_date: e.target.value})}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            
            <div className="form-group">
              <label>Время</label>
              <select
                value={bookingData.reservation_time}
                onChange={(e) => setBookingData({...bookingData, reservation_time: e.target.value})}
                required
              >
                <option value="10:00">10:00</option>
                <option value="11:00">11:00</option>
                <option value="12:00">12:00</option>
                <option value="13:00">13:00</option>
                <option value="14:00">14:00</option>
                <option value="15:00">15:00</option>
                <option value="16:00">16:00</option>
                <option value="17:00">17:00</option>
              </select>
            </div>
            
            <div className="form-group">
              <label>Дополнительные пожелания (необязательно)</label>
              <textarea
                value={bookingData.notes}
                onChange={(e) => setBookingData({...bookingData, notes: e.target.value})}
                rows="3"
                placeholder="Например: предпочитаемый мастер, аллергии и т.д."
              />
            </div>
            
            <div className="booking-actions">
              <button type="submit" className="btn-primary">
                Подтвердить запись
              </button>
              <button 
                type="button" 
                onClick={() => setPage('services')}
                className="btn-outline"
              >
                Назад к услугам
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // Рендер главной страницы
  const renderHomePage = () => {
    return (
      <div className="home-page">
        <div className="hero">
          <div className="hero-content">
            <h1>Bookly — сервис онлайн-записи</h1>
            <p>Выберите услугу, время и запишитесь за 2 минуты. Без звонков и ожидания.</p>
            
            {user ? (
              <div className="hero-actions">
                <button onClick={() => setPage('profile')} className="btn-primary btn-large">
                  Личный кабинет
                </button>
                <button onClick={handleLogout} className="btn-outline btn-large">
                  Выйти
                </button>
              </div>
            ) : (
              <div className="hero-actions">
                <button onClick={() => setPage('register')} className="btn-primary btn-large">
                  Начать сейчас
                </button>
                <button onClick={() => setPage('login')} className="btn-outline btn-large">
                  Войти в аккаунт
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="how-it-works">
          <h2 className="section-title">Как это работает?</h2>
          <div className="steps-grid">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Выбор услуги</h3>
              <p>Выберите нужную услугу из каталога</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Выбор времени</h3>
              <p>Система покажет только свободные слоты</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Заполнение данных</h3>
              <p>Укажите имя и контактный номер</p>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <h3>Подтверждение</h3>
              <p>Мы отправим подтверждение и напоминание</p>
            </div>
          </div>
        </div>
      </div>
    );
  };
// Добавь новую функцию рендера (перед renderCurrentPage):

// Рендер упрощенной админ-панели
const renderAdminPage = () => {
  // Тестовые данные прямо в компоненте
  const adminData = {
    stats: {
      total_users: 4,
      total_reservations: 12,
      total_revenue: 25600,
      pending_reservations: 2
    },
    users: [
      { id: 1, name: 'Администратор', email: 'admin@bookly.com', role: 'Админ', registrations: 0 },
      { id: 2, name: 'Иван Петров', email: 'ivan@bookly.com', role: 'Клиент', registrations: 3 },
      { id: 3, name: 'Мария Сидорова', email: 'maria@bookly.com', role: 'Клиент', registrations: 1 },
      { id: 4, name: 'Алексей Козлов', email: 'alex@bookly.com', role: 'Клиент', registrations: 2 }
    ],
    reservations: [
      { id: 1, user: 'Иван Петров', service: 'Стрижка', date: '25.12.2025 14:00', status: 'Подтверждено', price: 1500 },
      { id: 2, user: 'Мария Сидорова', service: 'Маникюр', date: '28.12.2025 16:30', status: 'Ожидает', price: 1800 },
      { id: 3, user: 'Алексей Козлов', service: 'Массаж', date: '30.12.2025 11:00', status: 'Подтверждено', price: 3000 }
    ]
  };

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>📊 Панель администратора</h1>
        <p>Управление системой Bookly</p>
      </div>

      {/* Дашборд */}
      <div className="admin-dashboard">
        <h2>📊 Общая статистика</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Всего пользователей</h3>
            <p className="stat-value">{adminData.stats.total_users}</p>
            <p className="stat-label">зарегистрировано</p>
          </div>
          <div className="stat-card">
            <h3>Всего записей</h3>
            <p className="stat-value">{adminData.stats.total_reservations}</p>
            <p className="stat-label">за всё время</p>
          </div>
          <div className="stat-card">
            <h3>Выручка</h3>
            <p className="stat-value">{adminData.stats.total_revenue.toLocaleString()} ₽</p>
            <p className="stat-label">общая</p>
          </div>
          <div className="stat-card">
            <h3>Ожидают подтверждения</h3>
            <p className="stat-value">{adminData.stats.pending_reservations}</p>
            <p className="stat-label">записей</p>
          </div>
        </div>

        <div className="quick-actions">
          <h2>Быстрые действия</h2>
          <div className="actions-grid">
            <button className="action-card" onClick={() => alert('Добавление услуги - скоро будет!')}>
              <span>➕</span>
              <h4>Добавить услугу</h4>
              <p>Создать новую услугу в каталоге</p>
            </button>
            <button className="action-card" onClick={() => alert('Управление пользователями - скоро будет!')}>
              <span>👥</span>
              <h4>Пользователи</h4>
              <p>Управление пользователями</p>
            </button>
            <button className="action-card" onClick={() => alert('Настройка расписания - скоро будет!')}>
              <span>📅</span>
              <h4>Расписание</h4>
              <p>Настроить доступное время</p>
            </button>
            <button className="action-card" onClick={() => alert('Создание отчетов - скоро будет!')}>
              <span>📊</span>
              <h4>Отчеты</h4>
              <p>Создать финансовый отчет</p>
            </button>
          </div>
        </div>
      </div>

      {/* Секция пользователей */}
      <div className="admin-section">
        <h2>👥 Последние пользователи</h2>
        <div className="users-list">
          {adminData.users.map(user => (
            <div key={user.id} className="user-card">
              <div className="user-avatar">
                {user.name.charAt(0)}
              </div>
              <div className="user-info">
                <h4>{user.name}</h4>
                <p>{user.email}</p>
                <div className="user-meta">
                  <span className={`role-badge ${user.role === 'Админ' ? 'role-admin' : 'role-user'}`}>
                    {user.role}
                  </span>
                  <span className="registrations">
                    Записей: {user.registrations}
                  </span>
                </div>
              </div>
              <div className="user-actions">
                <button 
                  className="btn-small"
                  onClick={() => alert(`Просмотр пользователя: ${user.name}`)}
                >
                  Просмотр
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Секция записей */}
      <div className="admin-section">
        <h2>📅 Последние записи</h2>
        <div className="reservations-list">
          {adminData.reservations.map(reservation => (
            <div key={reservation.id} className="reservation-card-admin">
              <div className="reservation-header">
                <div>
                  <h4>Запись #{reservation.id}</h4>
                  <p className="user-name">{reservation.user}</p>
                </div>
                <span className={`status-badge status-${reservation.status === 'Подтверждено' ? 'confirmed' : 'pending'}`}>
                  {reservation.status}
                </span>
              </div>
              
              <div className="reservation-details">
                <div className="detail">
                  <span className="label">Услуга:</span>
                  <span className="value">{reservation.service}</span>
                </div>
                <div className="detail">
                  <span className="label">Дата и время:</span>
                  <span className="value">{reservation.date}</span>
                </div>
                <div className="detail">
                  <span className="label">Стоимость:</span>
                  <span className="value price">{reservation.price.toLocaleString()} ₽</span>
                </div>
              </div>
              
              <div className="reservation-actions">
                <button 
                  className="btn-small"
                  onClick={() => alert(`Подробности записи #${reservation.id}`)}
                >
                  Подробнее
                </button>
                {reservation.status === 'Ожидает' && (
                  <button 
                    className="btn-small btn-success"
                    onClick={() => alert(`Подтверждение записи #${reservation.id}`)}
                  >
                    Подтвердить
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Кнопки возврата */}
      <div className="admin-footer">
        <button onClick={() => setPage('profile')} className="btn-primary">
          ← Назад в профиль
        </button>
        <button onClick={() => setPage('home')} className="btn-outline">
          На главную
        </button>
      </div>
    </div>
  );
};
const renderCurrentPage = () => {
  if (page === 'login') return renderLoginPage();
  if (page === 'register') return renderRegisterPage();
  if (page === 'profile') return renderProfilePage();
  if (page === 'services') return renderServicesPage();
  if (page === 'booking') return renderBookingPage();
  if (page === 'admin') return renderAdminPage(); 
  return renderHomePage();
};

  return (
    <div className="App">
      <header className="header">
        <nav>
          {user ? (
            <div className="user-menu">
              <button onClick={() => setPage('services')} className="nav-link">
                Услуги
              </button>
              <button onClick={() => setPage('profile')} className="nav-link">
                Личный кабинет
              </button>
              <span className="user-greeting">Привет, {user.name}</span>
              <button onClick={handleLogout} className="btn-outline">
                Выйти
              </button>
            </div>
          ) : (
            <div className="auth-links">
              <button onClick={() => setPage('services')} className="nav-link">
                Услуги
              </button>
              <button onClick={() => setPage('login')} className="btn-outline">
                Войти
              </button>
              <button onClick={() => setPage('register')} className="btn-primary">
                Записаться
              </button>
            </div>
          )}
        </nav>
      </header>

      <main>
        {renderCurrentPage()}
      </main>

      <footer className="footer">
        <div className="footer-content">
          <p>Bookly © 2025 — Сервис онлайн-записи</p>
        </div>
      </footer>
    </div>
  );
}
export default App;
