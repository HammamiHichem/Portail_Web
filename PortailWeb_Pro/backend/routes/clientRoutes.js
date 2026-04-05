const express = require("express");
const router = express.Router();

// 1. Importation du contrôleur
const clientController = require("../controllers/clientController");

// 2. Importation des middlewares de sécurité
const { protect } = require("../middleware/authMiddleware");

// --- 🛠️ LOGS DE DÉBOGAGE (Très important pour ton PFE) ---
console.log("--- [OOREDOO SYSTEM] Initialisation des Routes Clients ---");
console.log(
  "🔍 Recherche :",
  clientController.searchClients ? "✅ OK" : "❌ ERREUR (Nom fonction ?)",
);
console.log(
  "📊 Stats     :",
  clientController.getGlobalStats ? "✅ OK" : "❌ ERREUR (Nom fonction ?)",
);
console.log(
  "🚫 Résiliation:",
  clientController.terminateContract ? "✅ OK" : "❌ ERREUR (Nom fonction ?)",
);
console.log("---------------------------------------------------------");
// Change "stats/global" par "test-ooredoo" juste pour 1 minute
router.get("/stats/global", protect, clientController.getGlobalStats);
router.put("/terminate/:id", protect, clientController.terminateContract);
router.get("/search", protect, clientController.searchClients);

module.exports = router;
