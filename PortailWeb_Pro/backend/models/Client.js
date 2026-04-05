const { DataTypes } = require("sequelize");
// 🚩 CORRECTION CRUCIALE : Ajout des accolades pour récupérer l'instance exportée
const { sequelize } = require("../config/db");

const Client = sequelize.define(
  "Client",
  {
    nom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    prenom: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    telephone: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    adresse: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    // Zone géographique pour le filtrage Ooredoo (ex: Tunis, Sousse, Nord, etc.)
    zone: {
      type: DataTypes.STRING,
      allowNull: false, // Indispensable pour la sécurité par Zone Manager
    },
    type_offre: {
      type: DataTypes.STRING,
      defaultValue: "Ligne simple",
    },
    status_contrat: {
      type: DataTypes.ENUM("Actif", "Résilié"),
      defaultValue: "Actif",
    },
  },
  {
    tableName: "clients", // Nom de ta table dans MySQL Workbench
    timestamps: true, // Sequelize gérera automatiquement createdAt et updatedAt
    underscored: false, // Utilise updatedAt (camelCase) au lieu de updated_at
  },
);

module.exports = Client;
