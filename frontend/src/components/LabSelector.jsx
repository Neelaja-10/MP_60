import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function LabSelector({ auth, setSelectedLab, setItems }) {
  const [labs, setLabs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // ✅ HARDCODED LABS - No API dependency
    const hardcodedLabs = [
      { id: 1, name: "Chemistry Lab", image: "🧪 chemistry.jpg" },
      { id: 2, name: "Physics Lab", image: "🔬 physics.jpg" },
      { id: 3, name: "Electronics Lab", image: "⚡ electronics.jpg" },
      { id: 4, name: "Mechanics Lab", image: "🔧 mechanics.jpg" }
    ];
    
    setLabs(hardcodedLabs);
    setLoading(false);
  }, []);

  const selectLab = (lab) => {
    console.log("🎯 Selecting lab:", lab);  // DEBUG
    setSelectedLab(lab);
    setItems([]);  // Clear items
    navigate("/"); // Go to inventory
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <h1>🧪 Smart Lab Inventory</h1>
        <p>Loading labs...</p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>🧪 Smart Lab Inventory</h1>
      <h2 style={styles.subtitle}>Select Your Lab</h2>
      <div style={styles.grid}>
        {labs.map((lab) => (
          <div key={lab.id} style={styles.labCard} onClick={() => selectLab(lab)}>
            <div style={styles.labIcon}>{lab.image.split(" ")[0]}</div>
            <h3 style={styles.labName}>{lab.name}</h3>
            <p style={styles.labDesc}>Click to manage inventory</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "60px 20px",
    maxWidth: "1200px",
    margin: "0 auto",
    textAlign: "center",
    backgroundColor: "#1a1a1a",
    color: "white",
    minHeight: "100vh"
  },
  title: { fontSize: "36px", color: "#4caf50", marginBottom: "10px" },
  subtitle: { fontSize: "20px", color: "#ccc", marginBottom: "40px" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "30px",
    padding: "0 20px"
  },
  labCard: {
    background: "linear-gradient(145deg, #2a2a2a, #1f1f1f)",
    padding: "40px 24px",
    borderRadius: "20px",
    cursor: "pointer",
    transition: "all 0.3s ease",
    border: "3px solid transparent",
    boxShadow: "0 10px 30px rgba(0,0,0,0.3)"
  },
  labCardHover: {
    transform: "translateY(-10px)",
    borderColor: "#4caf50",
    boxShadow: "0 20px 40px rgba(76, 175, 80, 0.3)"
  },
  labIcon: { 
    fontSize: "64px", 
    marginBottom: "20px" 
  },
  labName: { 
    fontSize: "22px", 
    margin: "0 0 12px 0", 
    color: "white" 
  },
  labDesc: { 
    color: "#ccc", 
    margin: 0,
    fontSize: "14px"
  },
  loading: {
    padding: "100px 20px",
    textAlign: "center",
    color: "white",
    backgroundColor: "#1a1a1a",
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center"
  }
};

export default LabSelector;
