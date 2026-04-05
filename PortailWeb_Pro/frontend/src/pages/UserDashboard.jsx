import axios from "axios";
import { LayoutDashboard, LogOut, Search, User } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import ManagerDashboard from "./ManagerDashboard";

// --- COMPOSANT DE RECHERCHE INTERNE ---
// Ajout de la prop setResults pour que le Dashboard puisse mettre à jour la liste
function ClientSearchAgent({ results, setResults, currentFilter }) {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearch = useCallback(
    async (filterOverride = null) => {
      try {
        const token = localStorage.getItem("token");
        const activeFilter = filterOverride || currentFilter;

        // On envoie à la fois la recherche texte ET le filtre de statut (Actif/Résilié)
        const res = await axios.get(
          `http://localhost:5000/api/clients/search?query=${searchTerm}&status=${activeFilter}`,
          { headers: { Authorization: `Bearer ${token}` } },
        );
        setResults(res.data);
      } catch (err) {
        console.error(err);
        toast.error("Erreur de chargement des clients");
      }
    },
    [searchTerm, currentFilter, setResults],
  );

  // Relancer la recherche quand le filtre du Dashboard change
  useEffect(() => {
    handleSearch();
  }, [currentFilter, handleSearch]);

  return (
    <div style={sectionCardStyle}>
      <h3
        style={{
          color: "#ed1c24",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginTop: 0,
        }}
      >
        <Search size={22} />
        {currentFilter === "all"
          ? "Tous les Clients"
          : `Clients : ${currentFilter}s`}
      </h3>

      <div style={{ display: "flex", gap: "10px", marginBottom: "25px" }}>
        <input
          type="text"
          placeholder="Filtrer par nom, téléphone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={inputStyle}
          onKeyPress={(e) => e.key === "Enter" && handleSearch()}
        />
        <button onClick={() => handleSearch()} style={redButtonStyle}>
          Chercher
        </button>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr
              style={{
                borderBottom: "2px solid #ed1c24",
                color: "#ed1c24",
                textAlign: "left",
              }}
            >
              <th style={{ padding: "12px" }}>Client</th>
              <th style={{ padding: "12px" }}>Téléphone</th>
              <th style={{ padding: "12px" }}>Offre</th>
              <th style={{ padding: "12px" }}>Statut</th>
            </tr>
          </thead>
          <tbody>
            {results.length > 0 ? (
              results.map((c) => (
                <tr key={c.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "12px" }}>
                    <strong style={{ color: "#333" }}>
                      {c.nom} {c.prenom}
                    </strong>{" "}
                    <br />
                    <small style={{ color: "#666" }}>
                      {c.adresse} ({c.zone})
                    </small>
                  </td>
                  <td style={{ padding: "12px" }}>{c.telephone}</td>
                  <td style={{ padding: "12px" }}>{c.type_offre}</td>
                  <td
                    style={{
                      padding: "12px",
                      fontWeight: "bold",
                      color:
                        c.status_contrat === "Actif" ? "#28a745" : "#ed1c24",
                    }}
                  >
                    {c.status_contrat}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="4"
                  style={{
                    padding: "30px",
                    textAlign: "center",
                    color: "#999",
                  }}
                >
                  Aucun client trouvé pour ce filtre.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// --- DASHBOARD PRINCIPAL ---
export default function UserDashboard() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const userName = localStorage.getItem("userName") || "Agent";

  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!token) navigate("/login");
  }, [token, navigate]);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (!token) return null;

  return (
    <div
      style={{
        backgroundColor: "#f4f4f9",
        minHeight: "100vh",
        fontFamily: "'Segoe UI', Roboto, sans-serif",
      }}
    >
      <header style={headerStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <div style={logoBadgeStyle}>O</div>
          <div>
            <h1
              style={{
                color: "#fff",
                margin: 0,
                fontSize: "20px",
                fontWeight: "bold",
              }}
            >
              Espace Ooredoo Pro
            </h1>
            <p
              style={{
                color: "#ffcccc",
                margin: 0,
                fontSize: "13px",
                display: "flex",
                alignItems: "center",
                gap: "5px",
              }}
            >
              <User size={14} /> Connecté : <strong>{userName}</strong>
            </p>
          </div>
        </div>
        <button onClick={handleLogout} style={logoutButtonStyle}>
          <LogOut size={18} /> Déconnexion
        </button>
      </header>

      <main
        style={{ maxWidth: "1150px", margin: "0 auto", padding: "30px 20px" }}
      >
        {/* 1️⃣ MAINTENANT EN HAUT : LA LISTE DES CLIENTS */}
        <section style={{ marginBottom: "40px" }}>
          <ClientSearchAgent
            results={results}
            setResults={setResults}
            currentFilter={filter}
          />
        </section>

        <hr
          style={{
            border: "none",
            borderTop: "1px solid #ddd",
            marginBottom: "40px",
          }}
        />

        {/* 2️⃣ MAINTENANT EN BAS : L'APERÇU DÉCISIONNEL (ManagerDashboard) */}
        <section>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              marginBottom: "25px",
            }}
          >
            <LayoutDashboard color="#ed1c24" size={28} />
            <h2 style={{ margin: 0, color: "#333", fontSize: "22px" }}>
              Aperçu Décisionnel
            </h2>
          </div>
          {/* Le clic ici mettra à jour la liste qui est désormais au-dessus */}
          <ManagerDashboard onSelectFilter={(f) => setFilter(f)} />
        </section>
      </main>
    </div>
  );
}

// --- LES STYLES RESTENT INCHANGÉS ---
const headerStyle = {
  background: "linear-gradient(90deg, #ed1c24 0%, #b2181d 100%)",
  padding: "12px 40px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  boxShadow: "0 4px 12px rgba(237, 28, 36, 0.2)",
  position: "sticky",
  top: 0,
  zIndex: 1000,
};
const logoBadgeStyle = {
  width: "38px",
  height: "38px",
  backgroundColor: "#fff",
  color: "#ed1c24",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "22px",
  fontWeight: "900",
};
const logoutButtonStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "8px 18px",
  background: "rgba(255, 255, 255, 0.15)",
  color: "#fff",
  border: "1px solid rgba(255, 255, 255, 0.3)",
  borderRadius: "8px",
  cursor: "pointer",
  fontWeight: "600",
};
const sectionCardStyle = {
  background: "#fff",
  padding: "25px",
  borderRadius: "15px",
  boxShadow: "0 10px 30px rgba(0,0,0,0.05)",
};
const inputStyle = {
  flex: 1,
  padding: "12px 18px",
  borderRadius: "10px",
  border: "1px solid #e0e0e0",
  fontSize: "15px",
  outline: "none",
};
const redButtonStyle = {
  background: "#ed1c24",
  color: "white",
  border: "none",
  padding: "10px 30px",
  borderRadius: "10px",
  cursor: "pointer",
  fontWeight: "bold",
};
