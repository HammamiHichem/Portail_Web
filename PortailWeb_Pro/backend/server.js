const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// 🚩 CORRECTION : Utilisation des accolades pour extraire l'instance
const { sequelize } = require("./config/db");

// Importation des routes
const authRoutes = require("./routes/authRoutes");
const clientRoutes = require("./routes/clientRoutes");

// Configuration des variables d'environnement
dotenv.config();

const app = express();

// --- MIDDLEWARES ---
app.use(cors()); // Autorise les requêtes depuis ton Frontend React
app.use(express.json()); // Permet de lire le JSON envoyé dans les requêtes (req.body)

// --- ROUTES ---
// On monte les routes sur les préfixes correspondants
app.use("/api/auth", authRoutes);
app.use("/api/clients", clientRoutes);

// Test de base pour vérifier que le serveur répond
app.get("/", (req, res) => {
  res.send("🚀 Serveur Ooredoo (PFE) en ligne !");
});

// --- DÉMARRAGE ET SYNCHRONISATION ---
const PORT = process.env.PORT || 5000;

// On synchronise la base de données AVANT de lancer le serveur
sequelize
  .sync({ alter: true }) // Met à jour la structure (ex: ajout de la colonne 'zone') sans supprimer les données
  .then(() => {
    console.log("-----------------------------------------");
    console.log("🚀 Base de données synchronisée (Ooredoo)");

    app.listen(PORT, () => {
      console.log(`📡 Serveur démarré sur : http://localhost:${PORT}`);
      console.log(
        `🔗 Test API Clients : http://localhost:${PORT}/api/clients/search`,
      );
      console.log("-----------------------------------------");
    });
  })
  .catch((err) => {
    console.error("❌ Impossible de synchroniser la base de données :");
    console.error("Détail :", err.message);
    process.exit(1); // Arrête le processus en cas d'échec critique
  });
