import axios from "axios";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import SplashCursor from "../components/SplashCursor";

export default function AdminApproval() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState("pending"); // 'pending' ou 'approved'
  const [loading, setLoading] = useState(true);

  // Charger les utilisateurs depuis l'API
  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/auth/users");
      setUsers(res.data);
    } catch (error) {
      console.error("Erreur:", error);
      toast.error("Erreur lors de la récupération des données");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fonction pour Approuver
  const handleAction = async (id, action) => {
    try {
      const endpoint = action === "approve" ? "approve" : "reject";
      const res = await axios.put(
        `http://localhost:5000/api/auth/${endpoint}/${id}`,
      );
      toast.success(res.data.message);
      fetchUsers(); // Rafraîchir la liste
    } catch (err) {
      toast.error("Erreur lors de la vérification OTP");
      console.error(err);
    }
  };

  // Filtrage des données
  const filteredUsers = users.filter((u) =>
    filter === "pending" ? !u.isApproved : u.isApproved,
  );

  if (loading) return <div style={styles.loader}>Chargement...</div>;

  return (
    <div style={styles.container}>
      <SplashCursor />

      <div style={styles.card}>
        <h2 style={styles.title}>🛡️ Validation des Comptes Ooredoo</h2>

        {/* Onglets de filtrage */}
        <div style={styles.tabContainer}>
          <button
            onClick={() => setFilter("pending")}
            style={{
              ...styles.tab,
              ...(filter === "pending" ? styles.activeTab : {}),
            }}
          >
            En attente ({users.filter((u) => !u.isApproved).length})
          </button>
          <button
            onClick={() => setFilter("approved")}
            style={{
              ...styles.tab,
              ...(filter === "approved" ? styles.activeTab : {}),
            }}
          >
            Approuvés ({users.filter((u) => u.isApproved).length})
          </button>
        </div>

        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th>Nom & Prénom</th>
              <th>Email</th>
              <th>Rôle Demandé</th>
              <th>OTP</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.id} style={styles.row}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>
                    <span style={styles.roleBadge}>{user.role}</span>
                  </td>
                  <td>{user.isVerified ? "✅ Vérifié" : "❌ Non vérifié"}</td>
                  <td>
                    {!user.isApproved ? (
                      <div style={styles.actionGroup}>
                        <button
                          onClick={() => handleAction(user.id, "approve")}
                          style={styles.btnApprove}
                        >
                          Approuver
                        </button>
                        <button
                          onClick={() => handleAction(user.id, "reject")}
                          style={styles.btnReject}
                        >
                          Refuser
                        </button>
                      </div>
                    ) : (
                      <span style={{ color: "green", fontWeight: "bold" }}>
                        Actif
                      </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" style={styles.noData}>
                  Aucune demande ici.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Styles CSS-in-JS (Couleurs Ooredoo)
const styles = {
  container: {
    padding: "40px",
    backgroundColor: "#f4f4f4",
    minHeight: "100vh",
  },
  card: {
    backgroundColor: "white",
    borderRadius: "12px",
    padding: "30px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    position: "relative",
    zIndex: 10,
  },
  title: {
    color: "#ed1c24",
    borderBottom: "4px solid #ed1c24",
    paddingBottom: "15px",
    marginBottom: "25px",
  },
  tabContainer: { display: "flex", gap: "10px", marginBottom: "20px" },
  tab: {
    padding: "10px 20px",
    border: "none",
    borderRadius: "20px",
    cursor: "pointer",
    backgroundColor: "#ddd",
  },
  activeTab: { backgroundColor: "#ed1c24", color: "white" },
  table: { width: "100%", borderCollapse: "collapse" },
  tableHeader: { backgroundColor: "#333", color: "white", textAlign: "left" },
  row: { borderBottom: "1px solid #eee" },
  roleBadge: {
    backgroundColor: "#f0f0f0",
    padding: "5px 10px",
    borderRadius: "5px",
    fontSize: "12px",
    fontWeight: "bold",
  },
  btnApprove: {
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    padding: "8px 15px",
    borderRadius: "5px",
    cursor: "pointer",
    marginRight: "5px",
  },
  btnReject: {
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "8px 15px",
    borderRadius: "5px",
    cursor: "pointer",
  },
  noData: { textAlign: "center", padding: "40px", color: "#999" },
  loader: { textAlign: "center", marginTop: "100px", fontSize: "20px" },
};
