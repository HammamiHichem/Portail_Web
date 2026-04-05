import axios from "axios";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { useEffect, useState } from "react";
import { Doughnut } from "react-chartjs-2";
import toast from "react-hot-toast";

// Enregistrement des composants nécessaires pour Chart.js
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
);

export default function ManagerDashboard({ onSelectFilter = () => {} }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(
          "http://localhost:5000/api/clients/stats/global",
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        setStats(res.data);
      } catch (_err) {
        // On log l'erreur pour le développeur (F12 dans le navigateur)
        console.error("Erreur Stats Ooredoo:", _err);
        toast.error("Impossible de charger les statistiques");
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading || !stats) {
    return (
      <p style={{ textAlign: "center", padding: "50px" }}>
        📊 Analyse en cours...
      </p>
    );
  }

  const doughnutData = {
    labels: ["Actifs", "Résiliés"],
    datasets: [
      {
        data: [stats.actifs, stats.resilies],
        backgroundColor: ["#28a745", "#ed1c24"],
        hoverOffset: 10,
        borderWidth: 2,
      },
    ],
  };

  // Options pour rendre le graphique cliquable
  const doughnutOptions = {
    maintainAspectRatio: false,
    plugins: { legend: { position: "bottom" } },
    onClick: (evt, item) => {
      if (item.length > 0) {
        const index = item[0].index;
        const status = index === 0 ? "Actif" : "Résilié";
        onSelectFilter(status);
      }
    },
  };

  return (
    <div style={{ padding: "30px", backgroundColor: "#f8f9fa" }}>
      <div style={{ display: "flex", gap: "20px", marginBottom: "30px" }}>
        <div
          onClick={() => onSelectFilter("all")}
          style={{ flex: 1, cursor: "pointer" }}
        >
          <StatCard title="Total Clients" value={stats.total} color="#333" />
        </div>
        <div
          onClick={() => onSelectFilter("Actif")}
          style={{ flex: 1, cursor: "pointer" }}
        >
          <StatCard
            title="Contrats Actifs"
            value={stats.actifs}
            color="#28a745"
          />
        </div>
        <div
          onClick={() => onSelectFilter("Résilié")}
          style={{ flex: 1, cursor: "pointer" }}
        >
          <StatCard
            title="Taux de Résiliation"
            value={stats.tauxResiliation}
            color="#ed1c24"
          />
        </div>
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px" }}
      >
        <div style={chartContainerStyle}>
          <h3>Répartition des Contrats</h3>
          <div style={{ height: "300px" }}>
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
        </div>
        {/* ... Bar Chart reste inchangé ... */}
      </div>
    </div>
  );
}

// Composant réutilisable pour les cartes de stats
function StatCard({ title, value, color }) {
  return (
    <div
      style={{
        flex: 1,
        background: "white",
        padding: "20px",
        borderRadius: "10px",
        boxShadow: "0 2px 5px rgba(0,0,0,0.1)",
        borderLeft: `5px solid ${color}`,
      }}
    >
      <p
        style={{
          margin: 0,
          color: "#666",
          fontSize: "14px",
          fontWeight: "600",
        }}
      >
        {title}
      </p>
      <h2 style={{ margin: "5px 0 0 0", color: color, fontSize: "28px" }}>
        {value}
      </h2>
    </div>
  );
}

// Style des conteneurs de graphiques
const chartContainerStyle = {
  background: "white",
  padding: "25px",
  borderRadius: "12px",
  boxShadow: "0 4px 15px rgba(0,0,0,0.05)",
  textAlign: "center",
};
