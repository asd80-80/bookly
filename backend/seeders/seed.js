const { Role, User, Category, Service } = require('../models');

const seedDatabase = async () => {
  try {
    // 1. Создаем роли
    const roles = await Role.bulkCreate([
      { id: 1, name: 'admin' },
      { id: 2, name: 'client' }
    ]);
    console.log(' Роли созданы');

    // 2. Создаем тестовых пользователей
    const users = await User.bulkCreate([
      {
        name: 'Администратор',
        email: 'admin@bookly.com',
        phone: '+79991234567',
        password_hash: 'admin123',
        role_id: 1
      },
      {
        name: 'Иван Петров',
        email: 'ivan@bookly.com',
        phone: '+79992345678',
        password_hash: 'client123',
        role_id: 2
      },
      {
        name: 'Мария Сидорова',
        email: 'maria@bookly.com',
        phone: '+79993456789',
        password_hash: 'client123',
        role_id: 2
      }
    ]);
    console.log(' Пользователи созданы');

    // 3. Создаем категории услуг
    const categories = await Category.bulkCreate([
      { name: 'Парикмахерские услуги' },
      { name: 'Красота и уход' },
      { name: 'Спорт и здоровье' },
      { name: 'Ремонт и услуги' }
    ]);
    console.log(' Категории созданы');

    // 4. Создаем услуги
    const services = await Service.bulkCreate([
      {
        name: 'Мужская стрижка',
        description: 'Классическая мужская стрижка с укладкой',
        duration: 40,
        price: 1500.00,
        category_id: 1
      },
      {
        name: 'Женская стрижка',
        description: 'Стрижка, укладка, консультация стилиста',
        duration: 60,
        price: 2500.00,
        category_id: 1
      },
      {
        name: 'Маникюр',
        description: 'Классический маникюр с покрытием',
        duration: 90,
        price: 1800.00,
        category_id: 2
      },
      {
        name: 'Массаж спины',
        description: 'Расслабляющий массаж спины 60 минут',
        duration: 60,
        price: 3000.00,
        category_id: 3
      }
    ]);
    
    console.log(' Услуги созданы');

    console.log(' База данных успешно заполнена тестовыми данными!');
    console.log('\n Тестовые пользователи:');
    console.log('Админ: admin@bookly.com / admin123');
    console.log('Клиент: ivan@bookly.com / client123');

  } catch (error) {
    console.error(' Ошибка при заполнении БД:', error);
  }
};

module.exports = seedDatabase;