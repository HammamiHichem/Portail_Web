import axios from "axios";
import { useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate } from "react-router-dom";
import ElectricBorder from "../components/ElectricBorder";
import SplashCursor from "../components/SplashCursor"; // Ajout du curseur pour l'ambiance

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(
        "http://localhost:5000/api/auth/login",
        formData,
      );

      // --- STOCKAGE DES DONNÉES DE SESSION ---
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("userName", res.data.user.name);
      localStorage.setItem("userRole", res.data.user.role); // 👈 INDISPENSABLE pour App.jsx

      toast.success(`Bienvenue, ${res.data.user.name} !`);

      // --- REDIRECTION INTELLIGENTE ---
      if (res.data.user.role === "admin") {
        navigate("/admin"); // L'admin va directement approuver les agents
      } else {
        navigate("/dashboard"); // Le Manager/Zone Manager va sur son portail
      }
    } catch (err) {
      // Affiche le message précis du backend (ex: "Compte non approuvé")
      toast.error(err.response?.data?.message || "Erreur de connexion");
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "100vh",
        backgroundColor: "#f4f4f4",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Effet Splash en arrière-plan */}
      <SplashCursor />

      <ElectricBorder
        color="#ed1c24" // Rouge Ooredoo
        speed={1}
        chaos={0.1}
        borderRadius={12}
      >
        <div
          style={{
            width: "350px",
            padding: "40px 30px",
            textAlign: "center",
            fontFamily: "Arial, sans-serif",
            backgroundColor: "white",
            borderRadius: "12px",
            zIndex: 10,
            position: "relative",
          }}
        >
          <img
            src="https://upload.wikimedia.org/wikipedia/commons/9/9f/Ooredoo_logo.svg"
            alt="Ooredoo"
            style={{ width: "120px", marginBottom: "20px" }}
          />

          <h2 style={{ color: "#333", marginBottom: "10px", fontSize: "22px" }}>
            Portail Interne
          </h2>
          <p style={{ color: "#666", marginBottom: "25px", fontSize: "14px" }}>
            Connectez-vous pour gérer les accès
          </p>

          <form
            onSubmit={handleLogin}
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <input
              type="email"
              placeholder="Adresse Email Professionnelle"
              style={styles.input}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
            />
            <input
              type="password"
              placeholder="Mot de passe"
              style={styles.input}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
            />

            <button
              type="submit"
              style={styles.button}
              onMouseOver={(e) => (e.target.style.backgroundColor = "#c41219")}
              onMouseOut={(e) => (e.target.style.backgroundColor = "#ed1c24")}
            >
              Se connecter
            </button>

            <div style={{ marginTop: "15px", fontSize: "14px" }}>
              Pas encore de compte ?{" "}
              <Link
                to="/register"
                style={{
                  color: "#ed1c24",
                  textDecoration: "none",
                  fontWeight: "bold",
                }}
              >
                S'inscrire ici
              </Link>
            </div>
          </form>
        </div>
      </ElectricBorder>
    </div>
  );
}

// Styles réutilisables
const styles = {
  input: {
    padding: "14px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "15px",
    outline: "none",
    transition: "border 0.3s",
  },
  button: {
    padding: "14px",
    backgroundColor: "#ed1c24",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "bold",
    fontSize: "16px",
    boxShadow: "0 4px 10px rgba(237, 28, 36, 0.3)",
    transition: "0.3s",
    marginTop: "10px",
  },
};
