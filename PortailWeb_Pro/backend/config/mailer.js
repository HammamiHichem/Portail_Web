const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER, // Ton email Gmail
    pass: process.env.EMAIL_PASS, // Ton "Mot de passe d'application" Google
  },
});

module.exports = transporter;
