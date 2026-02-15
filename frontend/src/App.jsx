import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import Login from "./components/Login";
import LabSelector from "./components/LabSelector";
import InventoryList from "./components/InventoryList";
import BookingPage from "./components/BookingPage";
import QrScanner from "./components/QrScanner";
import { API_BASE_URL } from "./config";

const styles = {
  app: { minHeight: "100vh", backgroundColor: "#1a1a1a", color: "white", padding: "0" },
  navbar: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px", backgroundColor: "#2a2a2a", borderBottom: "1px solid #444" },
  logoSection: { display: "flex", alignItems: "center", gap: "12px" },
  logo: { margin: 0, color: "#4caf50", fontSize: "28px" },
  labTag: { background: "#4caf50", color: "white", padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold" },
  navLinks: { display: "flex", gap: "20px", alignItems: "center" },
  navLink: { 
    color: "#ccc", 
    textDecoration: "none", 
    padding: "8px 16px", 
    borderRadius: "6px", 
    transition: "all 0.2s", 
    cursor: "pointer"
  },
  logoutButton: { padding: "8px 16px", backgroundColor: "#d32f2f", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "14px" },
  notFound: { padding: "100px 20px", textAlign: "center", color: "#999" }
};

function AppContent({ auth, setAuth, items, setItems, selectedLab, setSelectedLab }) {
  const navigate = useNavigate();

  // In AppContent loadItems function:
const loadItems = async () => {
  if (!selectedLab?.id || !auth?.token) return;
  try {
    const headers = { Authorization: `Bearer ${auth.token}` };
    const res = await axios.get(`${API_BASE_URL}/api/labs/${selectedLab.id}/items`, { headers });
    setItems(res.data);
  } catch (err) {
    console.error("Failed to load items");
  }
};

<Route path="/" element={
  <InventoryList 
    items={items} 
    onItemsChange={loadItems}  // 👈 PASSES loadItems function
    auth={auth} 
    selectedLab={selectedLab} 
  />
} />

  // 🔄 AUTO REFRESH ON FOCUS (After QR Scanner)
  useEffect(() => {
    const handleFocus = () => {
      if (auth?.token && selectedLab?.id) {
        loadItems();
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [auth, selectedLab]);

  useEffect(() => {
    if (auth?.token && selectedLab?.id) loadItems();
  }, [auth, selectedLab]);

  const handleLogout = () => {
    setAuth(null);
    setSelectedLab(null);
    setItems([]);
    navigate("/");
  };

  // ✅ CRITICAL: AUTH CHECKS FIRST - NO BLANK SCREENS
  if (!auth) {
    return <Login onLogin={setAuth} />;
  }
  
  if (!selectedLab) {
    return <LabSelector auth={auth} setSelectedLab={setSelectedLab} setItems={setItems} />;
  }

  // ✅ LAB LOADED - Show navbar + routes
  return (
    <div style={styles.app}>
      <nav style={styles.navbar}>
        <div style={styles.logoSection}>
          <h1 style={styles.logo}>🧪 {selectedLab.name}</h1>
          <span style={styles.labTag}>Lab Inventory</span>
        </div>
        <div style={styles.navLinks}>
          <Link to="/" style={styles.navLink}>📋 Inventory</Link>
          <Link to="/booking" style={styles.navLink}>🔄 Booking</Link>
          <Link to="/scan" style={{...styles.navLink, backgroundColor: '#4caf50', color: 'white'}}>📱 QR Scan</Link>
          <button onClick={loadItems} style={{...styles.navLink, backgroundColor: '#2196f3', color: 'white'}}>
  🔄 Refresh
</button>

          <Link to="/labs" style={styles.navLink}>🏢 Switch Lab</Link>
          <button onClick={handleLogout} style={styles.logoutButton}>🚪 Logout ({auth.user?.username})</button>
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<InventoryList items={items} onItemsChange={setItems} auth={auth} selectedLab={selectedLab} />} />
        <Route path="/booking" element={<BookingPage items={items} auth={auth} selectedLab={selectedLab} onItemsChange={setItems} />} />
       <Route path="/scan" element={<QrScanner auth={auth} selectedLab={selectedLab} setItems={setItems} />} />

        <Route path="/labs" element={<LabSelector auth={auth} setSelectedLab={setSelectedLab} setItems={setItems} />} />
        <Route path="*" element={<div style={styles.notFound}>Page not found</div>} />
      </Routes>
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState(null);
  const [items, setItems] = useState([]);
  const [selectedLab, setSelectedLab] = useState(null);

  return (
    <Router>
      <div style={{ backgroundColor: "#1a1a1a", minHeight: "100vh" }}>
        <AppContent 
          auth={auth} 
          setAuth={setAuth} 
          items={items} 
          setItems={setItems} 
          selectedLab={selectedLab} 
          setSelectedLab={setSelectedLab} 
        />
      </div>
    </Router>
  );
}

export default App;
