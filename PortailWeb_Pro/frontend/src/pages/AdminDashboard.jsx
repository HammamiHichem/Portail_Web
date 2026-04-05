import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";

// --- COMPOSANT DE RECHERCHE ET GESTION CLIENTS ---
function ClientManager({ isAdmin }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);

  const handleSearch = async () => {
    if (!searchTerm) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/clients/search?query=${searchTerm}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setResults(res.data);
    } catch (err) {
      console.error(err); // Utilisation de err pour éviter le warning
      toast.error("Erreur de recherche");
    }
  };

  const handleResilier = async (id, nom) => {
    if (!window.confirm(`Voulez-vous vraiment résilier le contrat de ${nom} ?`))
      return;
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/clients/terminate/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success("Contrat résilié");
      handleSearch();
    } catch (err) {
      console.error(err); // Utilisation de err
      toast.error("Erreur lors de la résiliation");
    }
  };

  return (
    <div
      style={{
        background: "#fff",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        marginBottom: "30px",
      }}
    >
      <h3 style={{ color: "#ed1c24" }}>🔍 Recherche Client Ooredoo</h3>
      <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Nom, Prénom, N° ou Adresse..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "5px",
            border: "1px solid #ddd",
          }}
        />
        <button
          onClick={handleSearch}
          style={{
            background: "#ed1c24",
            color: "white",
            border: "none",
            padding: "10px 20px",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          Chercher
        </button>
      </div>

      <table
        style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}
      >
        <thead>
          <tr style={{ color: "#ed1c24", borderBottom: "2px solid #eee" }}>
            <th style={{ padding: "10px" }}>Client</th>
            <th style={{ padding: "10px" }}>Téléphone</th>
            <th style={{ padding: "10px" }}>Offre Actuelle</th>
            <th style={{ padding: "10px" }}>Statut</th>
            {isAdmin && <th style={{ padding: "10px" }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {results.map((c) => (
            <tr key={c.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: "10px" }}>
                {c.nom} {c.prenom} <br />{" "}
                <small style={{ color: "#666" }}>{c.adresse}</small>
              </td>
              <td style={{ padding: "10px" }}>{c.telephone}</td>
              <td style={{ padding: "10px" }}>{c.type_offre}</td>
              <td
                style={{
                  padding: "10px",
                  fontWeight: "bold",
                  color: c.status_contrat === "Actif" ? "#28a745" : "#bb2d3b",
                }}
              >
                {c.status_contrat}
              </td>
              {isAdmin && c.status_contrat === "Actif" && (
                <td style={{ padding: "10px" }}>
                  <button
                    onClick={() => handleResilier(c.id, c.nom)}
                    style={{
                      background: "#bb2d3b",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    Résilier
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get("http://localhost:5000/api/auth/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Erreur de connexion");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleApprove = async (id) => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/auth/approve/${id}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success("Agent approuvé !");
      loadUsers();
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de l'approbation.");
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Supprimer ${name} ?`)) return;
    try {
      const token = localStorage.getItem("token");
      const res = await axios.delete(
        `http://localhost:5000/api/auth/user/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      toast.success(res.data.message);
      loadUsers();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Erreur suppression.");
    }
  };

  if (loading)
    return (
      <div style={{ textAlign: "center", padding: "50px", color: "#ed1c24" }}>
        Chargement...
      </div>
    );

  return (
    <div
      style={{
        padding: "40px",
        backgroundColor: "#f4f4f4",
        minHeight: "100vh",
      }}
    >
      <h2
        style={{
          color: "#ed1c24",
          borderBottom: "3px solid #ed1c24",
          paddingBottom: "10px",
        }}
      >
        🛠️ Console Admin Ooredoo
      </h2>

      <ClientManager isAdmin={true} />

      <div
        style={{
          background: "white",
          padding: "20px",
          borderRadius: "10px",
          boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
        }}
      >
        <h3 style={{ color: "#333" }}>👥 Gestion des Agents</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#ed1c24", color: "white" }}>
              <th style={{ padding: "12px" }}>Nom</th>
              <th style={{ padding: "12px" }}>Email</th>
              <th style={{ padding: "12px" }}>Rôle</th>
              <th style={{ padding: "12px" }}>Statut</th>
              <th style={{ padding: "12px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: "12px" }}>{user.name}</td>
                <td style={{ padding: "12px" }}>{user.email}</td>
                <td style={{ padding: "12px" }}>{user.role}</td>
                <td
                  style={{
                    padding: "12px",
                    color: user.isApproved ? "#28a745" : "#ff9800",
                    fontWeight: "bold",
                  }}
                >
                  {user.isApproved ? "✅ Approuvé" : "⏳ En attente"}
                </td>
                <td style={{ padding: "12px", display: "flex", gap: "10px" }}>
                  {!user.isApproved && (
                    <button
                      onClick={() => handleApprove(user.id)}
                      style={{
                        background: "#28a745",
                        color: "white",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Approuver
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(user.id, user.name)}
                    style={{
                      background: "#bb2d3b",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
