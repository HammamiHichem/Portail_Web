const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = sequelize.define(
  "User",
  {
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        isEmail: true, // Sécurité supplémentaire pour le format email
      },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    // 3 Rôles spécifiques pour Ooredoo : admin, zone_manager, manager
    role: {
      type: DataTypes.ENUM("admin", "zone_manager", "manager"),
      defaultValue: "manager",
    },
    // Zone géographique pour le filtrage (ex: Tunis, Sousse, Sfax, etc.)
    zone: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    // Gestion OTP pour la vérification de l'email
    otp: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    isVerified: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    // Approbation manuelle par l'administrateur
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    // CONFIGURATION SUPPLÉMENTAIRE
    tableName: "users", // Correspond au nom de ta table dans MySQL Workbench
    timestamps: true, // Ajoute automatiquement createdAt et updatedAt
  },
);

module.exports = User;
