const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendOTPEmail } = require("../services/emailService");

// Utilitaire pour créer le code à 6 chiffres
const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

exports.register = async (req, res) => {
  try {
    const { name, email, password, role, zone } = req.body;

    // On vérifie si le gars n'est pas déjà dans la base
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    // Sécurité : on crypte le mot de passe avant de le ranger
    const hashedPassword = await bcrypt.hash(password, 10);
    const otp = generateOTP();

    // On crée l'utilisateur mais il est bloqué (isVerified: false)
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: role === "Manager Global" ? "manager" : "zone_manager",
      zone: zone || "Tunisie",
      otp,
      isVerified: false,
      isApproved: false,
    });

    console.log(`✅ [DB] Nouveau compte créé pour : ${email}`);
    console.log(`🔑 [DEBUG] Code OTP à saisir : ${otp}`);

    // On tente l'envoi de l'email
    const emailSent = await sendOTPEmail(email, otp);

    if (emailSent) {
      return res.status(201).json({
        message:
          "Inscription réussie ! Vérifiez votre boîte mail pour le code OTP.",
      });
    } else {
      // Cas où la DB est ok mais Brevo ne répond pas : on informe l'utilisateur mais on ne bloque pas la création du compte
      return res.status(201).json({
        message:
          "Compte créé, mais l'envoi de l'email a échoué. Contactez l'admin.",
      });
    }
  } catch (error) {
    console.error("❌ [REGISTER CRASH] :", error);
    res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
  }
};

// ======================
// ✅ VERIFY OTP
// ======================
exports.verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable" });
    }

    // Vérifier si le code correspond
    if (user.otp !== otp) {
      return res.status(400).json({ message: "Code OTP incorrect" });
    }

    // Mise à jour du statut de vérification
    user.isVerified = true;
    user.otp = null;
    await user.save();

    return res.json({ message: "Votre email a été vérifié avec succès !" });
  } catch (error) {
    console.error("❌ VERIFY ERROR:", error);
    return res
      .status(500)
      .json({ message: "Erreur lors de la vérification OTP" });
  }
};

// ======================
// 🔐 LOGIN
// ======================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "Ce compte n'existe pas" });
    }

    // Vérifier la validation OTP
    if (!user.isVerified) {
      return res.status(403).json({
        message:
          "Veuillez d'abord vérifier votre email avec le code OTP envoyé",
      });
    }

    // Vérifier l'approbation Admin
    if (!user.isApproved) {
      return res.status(403).json({
        message:
          "Votre compte est en attente de validation par l'administrateur",
      });
    }

    // Comparaison du mot de passe
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Mot de passe incorrect" });
    }

    // Génération du token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, zone: user.zone },
      process.env.JWT_SECRET || "ooredoo_secret_key",
      { expiresIn: "24h" },
    );

    return res.json({
      message: "Connexion réussie",
      token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
        zone: user.zone,
      },
    });
  } catch (error) {
    console.error("❌ LOGIN ERROR:", error);
    return res
      .status(500)
      .json({ message: "Erreur serveur lors de la connexion" });
  }
};

// ======================
// 👥 ADMIN ACTIONS
// ======================

// Liste de tous les utilisateurs
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ["password", "otp"] },
      order: [["createdAt", "DESC"]],
    });
    return res.json(users);
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Erreur lors de la récupération des utilisateurs" });
  }
};

// Approuver un utilisateur
exports.approveUser = async (req, res) => {
  try {
    const { id } = req.params;
    await User.update({ isApproved: true }, { where: { id } });
    return res.json({ message: "Utilisateur approuvé avec succès" });
  } catch (error) {
    return res.status(500).json({ message: "Erreur lors de l'approbation" });
  }
};

// Supprimer un utilisateur
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await User.destroy({ where: { id } });

    if (!deleted) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    return res.json({ message: "Compte utilisateur supprimé" });
  } catch (error) {
    return res.status(500).json({ message: "Erreur lors de la suppression" });
  }
};
