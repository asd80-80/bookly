const sequelize = require('../database');

const Role = require('./Role');
const User = require('./User');

// Связи
User.belongsTo(Role, { foreignKey: 'role_id' });
Role.hasMany(User, { foreignKey: 'role_id' });

// Экспортируем все модели
module.exports = {
  sequelize,
  Role,
  User
};