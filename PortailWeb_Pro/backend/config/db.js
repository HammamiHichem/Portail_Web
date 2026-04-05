const { Sequelize } = require("sequelize");
require("dotenv").config();

// Création de l'instance Sequelize
const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: "mysql",
    port: process.env.DB_PORT || 3306,
    logging: false,
    define: {
      timestamps: true,
    },
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
  },
);

// Test de connexion
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log("-----------------------------------------");
    console.log("✅ Connexion MySQL réussie : " + process.env.DB_NAME);
    console.log("-----------------------------------------");
  } catch (error) {
    console.error("❌ Erreur de connexion DB :", error.message);
    process.exit(1);
  }
};

connectDB();

// 🚩 EXPORTATION CORRIGÉE (sous forme d'objet)
module.exports = { sequelize };
