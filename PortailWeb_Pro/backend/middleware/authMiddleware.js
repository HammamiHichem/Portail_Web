const jwt = require("jsonwebtoken");
const User = require("../models/User");

// --- MIDDLEWARE POUR TOUS LES UTILISATEURS CONNECTÉS ---
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "ooredoo_secret_key",
      );

      // Récupérer l'utilisateur (Agent ou Admin)
      const user = await User.findByPk(decoded.id);

      if (!user) {
        return res.status(401).json({ message: "Utilisateur non trouvé" });
      }

      req.user = user;
      next();
    } catch (error) {
      console.error("Erreur Token Protect:", error);
      res.status(401).json({ message: "Session expirée ou token invalide" });
    }
  } else {
    res.status(401).json({ message: "Pas de token, accès refusé" });
  }
};

// --- MIDDLEWARE RÉSERVÉ UNIQUEMENT AUX ADMINS ---
const protectAdmin = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET || "ooredoo_secret_key",
      );

      const user = await User.findByPk(decoded.id);

      if (user && user.role === "admin") {
        req.user = user;
        next();
      } else {
        res.status(403).json({ message: "Accès réservé à l'Admin Ooredoo" });
      }
    } catch (error) {
      console.error("Erreur Token Admin:", error);
      res.status(401).json({ message: "Session expirée ou token invalide" });
    }
  } else {
    res.status(401).json({ message: "Pas de token, accès refusé" });
  }
};

// EXPORTATION DES DEUX FONCTIONS
module.exports = { protect, protectAdmin };
