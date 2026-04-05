const Client = require("../models/Client");
const { Op } = require("sequelize");
const { sequelize } = require("../config/db");
const OOREDOO_ZONES = require("../config/zones");

/**
 * 🔹 Fonction utilitaire pour transformer la zone de l'utilisateur en filtre SQL
 * L'Admin ne reçoit aucun filtre (voit tout).
 * L'Agent/Manager reçoit un filtre avec la liste des villes de sa zone.
 */
const getZoneFilter = (user) => {
  // L'ADMIN voit tout
  if (user.role.toLowerCase() === "admin") return {};

  // Si l'utilisateur est rattaché à une zone (ex: "Sud")
  if (user.zone && OOREDOO_ZONES[user.zone]) {
    // On crée un filtre : WHERE zone IN ('Gabès', 'Médenine', 'Tataouine', ...)
    return { zone: { [Op.in]: OOREDOO_ZONES[user.zone] } };
  }

  // Sécurité : si aucune zone valide n'est trouvée, on bloque l'accès aux données
  return { id: null };
};

// 📊 1. Statistiques unifiées (Nord-Est, Nord-Ouest, Centre-Est, Centre-Ouest, Sud)
exports.getGlobalStats = async (req, res) => {
  try {
    const user = req.user;

    // On récupère le filtre de zone dynamique
    const whereCondition = getZoneFilter(user);

    // Calcul des chiffres clés selon la zone
    const total = await Client.count({ where: whereCondition });
    const actifs = await Client.count({
      where: { ...whereCondition, status_contrat: "Actif" },
    });
    const resilies = await Client.count({
      where: { ...whereCondition, status_contrat: "Résilié" },
    });

    // Répartition par Zone (Seulement pour l'admin, car l'agent n'en voit qu'une)
    let zoneStats = [];
    if (user.role.toLowerCase() === "admin") {
      zoneStats = await Client.findAll({
        attributes: [
          "zone",
          [sequelize.fn("COUNT", sequelize.col("id")), "count"],
        ],
        group: ["zone"],
      });
    }

    // Répartition par Offre (pour le Bar Chart)
    const offerStats = await Client.findAll({
      where: whereCondition,
      attributes: [
        "type_offre",
        [sequelize.fn("COUNT", sequelize.col("id")), "count"],
      ],
      group: ["type_offre"],
    });

    const taux = total > 0 ? ((resilies / total) * 100).toFixed(1) : 0;

    res.json({
      total,
      actifs,
      resilies,
      tauxResiliation: taux + "%",
      zoneStats,
      offerStats,
    });
  } catch (error) {
    console.error("❌ Stats Error:", error.message);
    res
      .status(500)
      .json({ message: "Erreur lors du calcul des statistiques." });
  }
};

// 🔍 2. Recherche de clients (Filtrée par zone)
exports.searchClients = async (req, res) => {
  try {
    const { query, status } = req.query;
    const user = req.user;

    // On combine le filtre de zone avec la recherche textuelle
    const zoneFilter = getZoneFilter(user);

    let whereCondition = {
      ...zoneFilter,
      [Op.and]: [
        {
          [Op.or]: [
            { nom: { [Op.like]: `%${query || ""}%` } },
            { prenom: { [Op.like]: `%${query || ""}%` } },
            { telephone: { [Op.like]: `%${query || ""}%` } },
          ],
        },
      ],
    };

    // Filtre par statut (Actif/Résilié)
    if (status && status !== "all") {
      whereCondition.status_contrat = status;
    }

    const clients = await Client.findAll({
      where: whereCondition,
      order: [["nom", "ASC"]],
    });

    res.json(clients);
  } catch (error) {
    console.error("❌ Search Error:", error.message);
    res.status(500).json({ message: "Erreur recherche." });
  }
};

// 🚫 3. Résiliation de contrat (Sécurisée)
exports.terminateContract = async (req, res) => {
  try {
    const { id } = req.params;
    const user = req.user;

    const client = await Client.findByPk(id);
    if (!client) return res.status(404).json({ message: "Client non trouvé." });

    // VÉRIFICATION STRICTE : L'agent a-t-il le droit de toucher à ce client ?
    const zoneVilles = OOREDOO_ZONES[user.zone] || [];
    const isOwnerOfZone = zoneVilles.includes(client.zone);

    if (user.role.toLowerCase() !== "admin" && !isOwnerOfZone) {
      return res.status(403).json({
        message: "Action interdite : ce client appartient à une autre zone.",
      });
    }

    await client.update({
      status_contrat: "Résilié",
      type_offre: "Contrat résilié",
    });

    res.json({ message: "Contrat résilié avec succès." });
  } catch (error) {
    console.error("❌ Termination Error:", error.message);
    res.status(500).json({ message: "Erreur serveur lors de la résiliation." });
  }
};
