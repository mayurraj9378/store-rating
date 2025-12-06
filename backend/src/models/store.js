module.exports = (sequelize, DataTypes) => {
  const Store = sequelize.define("Store", {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { len: [20, 60] }
    },
    address: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { len: [1, 400] }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    ownerId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    category: {
      type: DataTypes.STRING,
      allowNull: true
    }
  }, {
    tableName: "stores"
  });

  return Store;
};