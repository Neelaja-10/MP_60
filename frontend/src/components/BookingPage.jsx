import { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config";

function BookingPage({ auth, selectedLab }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (selectedLab?.id && auth?.token) {
      loadItems();
    } else {
      setLoading(false);
      setError("No lab selected or not logged in");
    }
  }, [selectedLab?.id, auth?.token]);

  const loadItems = async () => {
    try {
      console.log("🔄 Loading booking items for lab:", selectedLab?.id);
      setLoading(true);
      setError(null);
      
      const res = await axios.get(`${API_BASE_URL}/api/labs/${selectedLab.id}/items`, {
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
      
      console.log("✅ Booking items loaded:", res.data);
      setItems(res.data);
    } catch (err) {
      console.error("❌ Booking load error:", err.response?.data || err.message);
      setError(err.response?.data?.error || "Failed to load items");
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBorrow = async (item) => {
    if (item.available === 0) {
      alert("❌ No items available!");
      return;
    }

    try {
      console.log("📤 Borrowing item:", item.id);
      await axios.post(`${API_BASE_URL}/api/booking/${item.id}/borrow`, {}, {
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
      alert(`✅ Borrowed ${item.name}!`);
      loadItems();  // Refresh
    } catch (err) {
      console.error("❌ Borrow error:", err.response?.data);
      alert(err.response?.data?.error || "❌ Borrow failed");
    }
  };

  const handleReturn = async (item) => {
    try {
      console.log("📤 Returning item:", item.id);
      await axios.post(`${API_BASE_URL}/api/booking/${item.id}/return`, {}, {
        headers: { 'Authorization': `Bearer ${auth.token}` }
      });
      alert(`✅ Returned ${item.name}!`);
      loadItems();  // Refresh
    } catch (err) {
      console.error("❌ Return error:", err.response?.data);
      alert(err.response?.data?.error || "❌ Return failed");
    }
  };

  // 🔧 DEBUG INFO
  console.log("BookingPage render:", { selectedLab: selectedLab?.name, items: items.length, loading, error });

  if (!selectedLab?.id || !auth?.token) {
    return (
      <div style={styles.center}>
        <h2>⚠️ Select a lab and login first</h2>
        <p>Lab: {selectedLab?.name || "None"} | Logged in: {auth?.token ? "Yes" : "No"}</p>
      </div>
    );
  }

  if (loading) {
    return <div style={styles.center}>⏳ Loading items...</div>;
  }

  if (error) {
    return (
      <div style={styles.center}>
        <h3>❌ Error</h3>
        <p>{error}</p>
        <button onClick={loadItems} style={styles.retryBtn}>Retry</button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>📋 {selectedLab.name} - Bookings ({items.length} items)</h2>
        <button onClick={loadItems} style={styles.refreshBtn}>🔄 Refresh</button>
      </div>

      <div style={styles.tableContainer}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Item</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Total</th>
              <th style={styles.th}>Available</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => (
              <tr key={item.id} style={styles.tr}>
                <td style={styles.td}><strong>{item.name}</strong></td>
                <td style={styles.td}>{item.category || "-"}</td>
                <td style={styles.td}>{item.quantity}</td>
                <td style={item.available === 0 ? styles.lowStock : styles.td}>
                  {item.available}
                </td>
                <td style={styles.td}>
                  <span style={
                    item.available === 0 ? styles.statusOut :
                    item.available < item.quantity * 0.2 ? styles.statusLow : styles.statusOk
                  }>
                    {item.available === 0 ? "🛑 OUT" : 
                     item.available < item.quantity * 0.2 ? "⚠️ LOW" : "✅ OK"}
                  </span>
                </td>
                <td style={styles.td}>
                  <button 
                    onClick={() => handleBorrow(item)} 
                    style={styles.borrowBtn}
                    disabled={item.available === 0}
                  >
                    {item.available === 0 ? "BORROWED" : "BORROW"}
                  </button>
                  <button 
                    onClick={() => handleReturn(item)} 
                    style={styles.returnBtn}
                  >
                    RETURN
                  </button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan="6" style={styles.empty}>
                  No items available for booking in <strong>{selectedLab.name}</strong>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const styles = {
  container: { padding: "24px", backgroundColor: "#1a1a1a", color: "white", minHeight: "80vh", borderRadius: "12px" },
  center: { textAlign: "center", padding: "60px 20px", color: "#ccc", fontSize: "18px" },
  header: { 
    display: "flex", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: "24px", 
    paddingBottom: "16px", 
    borderBottom: "2px solid #444" 
  },
  refreshBtn: { 
    padding: "12px 24px", 
    background: "#2196f3", 
    color: "white", 
    border: "none", 
    borderRadius: "8px", 
    cursor: "pointer", 
    fontWeight: "bold",
    fontSize: "14px"
  },
  retryBtn: { 
    padding: "12px 24px", 
    background: "#4caf50", 
    color: "white", 
    border: "none", 
    borderRadius: "8px", 
    cursor: "pointer", 
    fontWeight: "bold",
    marginTop: "16px"
  },
  tableContainer: { 
    background: "#333", 
    borderRadius: "12px", 
    overflow: "hidden", 
    boxShadow: "0 8px 32px rgba(0,0,0,0.3)" 
  },
  table: { width: "100%", borderCollapse: "collapse" },
  tr: { borderBottom: "1px solid #444" },
  th: { 
    padding: "16px 12px", 
    background: "#2a2a2a", 
    color: "#ccc", 
    textAlign: "left", 
    fontWeight: "bold", 
    borderBottom: "2px solid #444" 
  },
  td: { 
    padding: "16px 12px", 
    verticalAlign: "middle" 
  },
  lowStock: { 
    color: "#f44336", 
    fontWeight: "bold" 
  },
  borrowBtn: { 
    padding: "10px 16px", 
    background: "#ff9800", 
    color: "white", 
    border: "none", 
    borderRadius: "6px", 
    marginRight: "12px",
    cursor: "pointer", 
    fontWeight: "bold", 
    fontSize: "14px" 
  },
  returnBtn: { 
    padding: "10px 16px", 
    background: "#4caf50", 
    color: "white", 
    border: "none", 
    borderRadius: "6px", 
    cursor: "pointer", 
    fontWeight: "bold", 
    fontSize: "14px" 
  },
  statusOk: { color: "#4caf50", fontWeight: "bold" },
  statusLow: { color: "#ff9800", fontWeight: "bold" },
  statusOut: { color: "#f44336", fontWeight: "bold" },
  empty: { 
    textAlign: "center", 
    padding: "60px 20px", 
    color: "#999", 
    fontSize: "18px",
    background: "#2a2a2a"
  }
};

export default BookingPage;
