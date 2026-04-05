import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();

  // 1. État initial avec Rôles corrigés et Zone par défaut
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "manager", // Valeur backend : manager ou zone_manager
    zone: "Nord-Est", // Zone par défaut
  });

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  // --- ÉTAPE 1 : Inscription et Envoi de l'OTP ---
  const handleRegisterRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/register-request",
        formData,
      );

      toast.success(response.data.message);
      setStep(2);
    } catch (err) {
      console.error("Erreur Inscription:", err.response?.data);
      toast.error(
        err.response?.data?.message || "Erreur lors de l'envoi de la demande",
      );
    } finally {
      setLoading(false);
    }
  };

  // --- ÉTAPE 2 : Vérification du code OTP ---
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/verify-otp",
        {
          email: formData.email,
          otp: otp,
        },
      );

      toast.success(response.data.message);
      setTimeout(() => navigate("/login"), 2500);
    } catch (err) {
      console.error("Erreur OTP:", err.response?.data);
      toast.error(err.response?.data?.message || "Code incorrect ou expiré");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={containerStyle}>
      <div style={cardStyle}>
        {step === 1 ? (
          <form onSubmit={handleRegisterRequest} style={formStyle}>
            <h2 style={{ color: "#ed1c24", marginBottom: "10px" }}>
              🔴 Inscription Ooredoo
            </h2>
            <p
              style={{ fontSize: "14px", color: "#666", marginBottom: "20px" }}
            >
              Demandez un accès selon votre zone géographique.
            </p>

            <input
              style={inputStyle}
              type="text"
              placeholder="Nom complet"
              required
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
            />

            <input
              style={inputStyle}
              type="email"
              placeholder="Email professionnel"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />

            <input
              style={inputStyle}
              type="password"
              placeholder="Mot de passe"
              required
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
            />

            {/* --- SÉLECTION DU RÔLE --- */}
            <label style={labelStyle}>Votre Rôle :</label>
            <select
              style={inputStyle}
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
            >
              <option value="manager">Agent / Manager</option>
              <option value="zone_manager">Zone Manager</option>
            </select>

            {/* --- SÉLECTION DE LA ZONE OOREDOO --- */}
            <label style={labelStyle}>Votre Zone Géographique :</label>
            <select
              style={inputStyle}
              value={formData.zone}
              onChange={(e) =>
                setFormData({ ...formData, zone: e.target.value })
              }
            >
              <option value="Nord-Est">🌍 Zone 1 : Nord-Est</option>
              <option value="Nord-Ouest">🌄 Zone 2 : Nord-Ouest</option>
              <option value="Centre-Est">🌊 Zone 3 : Centre-Est</option>
              <option value="Centre-Ouest">🌵 Zone 4 : Centre-Ouest</option>
              <option value="Sud">🏜️ Zone 5 : Sud</option>
            </select>

            <button type="submit" disabled={loading} style={btnStyle}>
              {loading ? "Traitement en cours..." : "Envoyer la demande"}
            </button>

            <Link to="/login" style={linkStyle}>
              Déjà un compte ? Se connecter ici
            </Link>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} style={formStyle}>
            <h2 style={{ color: "#28a745" }}>Vérification Email</h2>
            <p
              style={{ fontSize: "14px", color: "#666", marginBottom: "20px" }}
            >
              Code envoyé à : <strong>{formData.email}</strong>
            </p>

            <input
              style={{
                ...inputStyle,
                textAlign: "center",
                fontSize: "20px",
                letterSpacing: "5px",
              }}
              type="text"
              placeholder="000000"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength="6"
            />

            <button
              type="submit"
              disabled={loading}
              style={{ ...btnStyle, background: "#28a745" }}
            >
              {loading ? "Vérification..." : "Valider mon email"}
            </button>

            <button
              type="button"
              onClick={() => setStep(1)}
              style={{
                background: "none",
                border: "none",
                color: "#ed1c24",
                cursor: "pointer",
                marginTop: "10px",
              }}
            >
              Modifier l'email / Retour
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// --- STYLES ---
const containerStyle = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  minHeight: "100vh",
  backgroundColor: "#f4f4f4",
};

const cardStyle = {
  backgroundColor: "white",
  padding: "30px",
  borderRadius: "15px",
  boxShadow: "0 10px 25px rgba(0,0,0,0.1)",
  width: "100%",
  maxWidth: "400px",
};

const formStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "15px",
};

const labelStyle = {
  fontSize: "13px",
  fontWeight: "bold",
  color: "#555",
  marginBottom: "-10px",
  textAlign: "left",
};

const inputStyle = {
  padding: "12px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  fontSize: "16px",
  outline: "none",
};

const btnStyle = {
  padding: "14px",
  background: "#ed1c24",
  color: "white",
  border: "none",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "bold",
  fontSize: "16px",
  transition: "0.3s",
};

const linkStyle = {
  marginTop: "15px",
  fontSize: "14px",
  color: "#ed1c24",
  textDecoration: "none",
  fontWeight: "500",
  textAlign: "center",
};
