import { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function VerifyOTP() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // On récupère l'email s'il est passé en paramètre d'URL (ex: ?email=test@test.com)
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(
          "✅ Email vérifié ! Attendez maintenant l'approbation de l'admin.",
        );
        // Redirection vers le login après 2 secondes
        setTimeout(() => navigate("/login"), 2000);
      } else {
        toast.error(data.message || "Code incorrect");
      }
    } catch (err) {
      toast.error("Erreur réseau. Vérifiez que le serveur est lancé.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        backgroundColor: "#f4f4f4",
      }}
    >
      <div
        style={{
          background: "white",
          padding: "40px",
          borderRadius: "15px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <h2 style={{ color: "#ed1c24", marginBottom: "20px" }}>
          🔴 Vérification Ooredoo
        </h2>
        <p style={{ color: "#666", marginBottom: "30px" }}>
          Saisissez le code reçu par email pour valider votre demande.
        </p>

        <form onSubmit={handleVerify}>
          <input
            type="email"
            placeholder="Votre email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="text"
            placeholder="Code OTP (6 chiffres)"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
            maxLength="6"
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              ...buttonStyle,
              backgroundColor: loading ? "#ccc" : "#ed1c24",
              cursor: loading ? "not-allowed" : "pointer",
            }}
          >
            {loading ? "Vérification..." : "Vérifier mon compte"}
          </button>
        </form>
      </div>
    </div>
  );
}

// Styles simples en objets JS
const inputStyle = {
  width: "100%",
  padding: "12px",
  marginBottom: "15px",
  borderRadius: "8px",
  border: "1px solid #ddd",
  fontSize: "16px",
  boxSizing: "border-box",
};

const buttonStyle = {
  width: "100%",
  padding: "12px",
  color: "white",
  border: "none",
  borderRadius: "8px",
  fontSize: "16px",
  fontWeight: "bold",
  transition: "0.3s",
};
