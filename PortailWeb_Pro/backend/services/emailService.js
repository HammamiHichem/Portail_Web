const SibApiV3Sdk = require("sib-api-v3-sdk");
require("dotenv").config();

// Initialisation du client
const client = SibApiV3Sdk.ApiClient.instance;
const apiKey = client.authentications["api-key"];
apiKey.apiKey = process.env.BREVO_API_KEY;

const tranEmailApi = new SibApiV3Sdk.TransactionalEmailsApi();

const sendOTPEmail = async (email, otp) => {
  // 🚩 IMPORTANT : On crée l'instance de l'email
  let sendSmtpEmail = new SibApiV3Sdk.SendSmtpEmail();

  // On remplit les paramètres un par un pour éviter l'erreur "missing parameter"
  sendSmtpEmail.subject = "Votre code de vérification Ooredoo";
  sendSmtpEmail.htmlContent = `
    <html>
      <body style="font-family: Arial, sans-serif;">
        <h2 style="color: #ed1c24;">Validation de votre compte</h2>
        <p>Voici votre code de sécurité : <strong>${otp}</strong></p>
        <p>Ce code est nécessaire pour confirmer votre identité sur le Portail Pro.</p>
      </body>
    </html>`;

  // 🚩 L'EXPÉDITEUR : Mets ton email Brevo ici
  sendSmtpEmail.sender = {
    name: "Portail Ooredoo",
    email: "dvrdvr353@gmail.com",
  };

  // LE DESTINATAIRE
  sendSmtpEmail.to = [{ email: email }];

  try {
    const data = await tranEmailApi.sendTransacEmail(sendSmtpEmail);
    console.log("📧 [BREVO] Email envoyé avec succès !");
    return true;
  } catch (error) {
    console.error("❌ [BREVO ERROR] L'envoi a échoué.");
    // On affiche l'erreur complète pour débugger si besoin
    if (error.response && error.response.body) {
      console.log("Détail Brevo :", JSON.stringify(error.response.body));
    }
    return false;
  }
};

module.exports = { sendOTPEmail };
