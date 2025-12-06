const { Sequelize, DataTypes } = require("sequelize");
const path = require("path");

// Database configuration
const config = {
  dialect: "sqlite",
  storage: path.join(__dirname, "../../database.sqlite"),
  logging: console.log
};

// Create Sequelize instance
const sequelize = new Sequelize({
  dialect: config.dialect,
  storage: config.storage,
  logging: config.logging
});

// Import models
const User = require("./user")(sequelize, DataTypes);
const Store = require("./store")(sequelize, DataTypes);

// Setup associations
User.hasMany(Store, { foreignKey: "ownerId", as: "stores" });
Store.belongsTo(User, { foreignKey: "ownerId", as: "owner" });

// Export everything
module.exports = {
  sequelize,
  Sequelize,
  DataTypes,
  User,
  Store
};