const express = require("express");
const router = express.Router(); // Vérifie qu'il n'y a pas d'espace ou de faute ici
const authController = require("../controllers/authController");
const { protectAdmin } = require("../middleware/authMiddleware");

// --- ROUTES PUBLIQUES ---
router.post("/register-request", authController.register);
router.post("/verify-otp", authController.verifyOTP);
router.post("/login", authController.login);

// --- ROUTES ADMIN SÉCURISÉES ---
router.get("/users", protectAdmin, authController.getAllUsers);
router.put("/approve/:id", protectAdmin, authController.approveUser);
router.delete("/user/:id", protectAdmin, authController.deleteUser);

module.exports = router;
