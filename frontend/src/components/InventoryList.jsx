import { useState } from "react";
import axios from "axios";
import QRCode from "react-qr-code";  // ✅ QR library added

function InventoryList({ items, onItemsChange, auth }) {
  const [form, setForm] = useState({
    id: null,
    name: "",
    category: "",
    quantity: 1,
    available: 1,
  });
  const [search, setSearch] = useState("");
  const [showQR, setShowQR] = useState(null);  // ✅ QR modal state

  const resetForm = () => {
    setForm({
      id: null,
      name: "",
      category: "",
      quantity: 1,
      available: 1,
    });
  };

  const getHeaders = () =>
    auth?.token ? { Authorization: `Bearer ${auth.token}` } : {};

  const reloadItems = async () => {
    const res = await axios.get("http://localhost:5000/api/items", {
      headers: getHeaders(),
    });
    onItemsChange(res.data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (form.id) {
        await axios.put(
          `http://localhost:5000/api/items/${form.id}`,
          {
            name: form.name,
            category: form.category,
            quantity: form.quantity,
            available: form.available,
          },
          { headers: getHeaders() }
        );
      } else {
        await axios.post(
          "http://localhost:5000/api/items",
          {
            name: form.name,
            category: form.category,
            quantity: form.quantity,
            available: form.available,
          },
          { headers: getHeaders() }
        );
      }

      resetForm();
      await reloadItems();
    } catch (err) {
      console.error("Full error:", err.response?.data || err.message);
      const errorMsg = err.response?.data?.error || "Error saving item";
      alert(errorMsg);
    }
  };

  const handleEdit = (item) => {
    setForm({
      id: item.id,
      name: item.name || "",
      category: item.category || "",
      quantity: item.quantity || 0,
      available: item.available || 0,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/items/${id}`, {
        headers: getHeaders(),
      });
      await reloadItems();
    } catch (err) {
      console.error(err);
      alert("Error deleting item");
    }
  };

  const handleSearch = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/items/search?q=${encodeURIComponent(search)}`,
        { headers: getHeaders() }
      );
      onItemsChange(res.data);
    } catch (err) {
      console.error(err);
      onItemsChange([]);
    }
  };

  // ✅ NEW: QR Code handler
  const handleShowQR = async (itemId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/items/${itemId}/qr`, {
        headers: getHeaders(),
      });
      setShowQR(res.data);
    } catch (err) {
      alert("Error loading QR data");
    }
  };

  const closeQR = () => {
    setShowQR(null);
  };

  return (
    <div style={styles.wrapper}>
      <h2>Inventory Management</h2>

      <div style={styles.searchRow}>
        <input
          type="text"
          placeholder="Search by name or category"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.input}
        />
        <button onClick={handleSearch} style={styles.button}>
          Search
        </button>
      </div>

      <form onSubmit={handleSubmit} style={styles.form}>
        <div>
          <label>Name
            <input
              style={styles.input}
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              required
            />
          </label>
        </div>

        <div>
          <label>Category
            <input
              style={styles.input}
              type="text"
              value={form.category}
              onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
            />
          </label>
        </div>

        <div>
          <label>Quantity
            <input
              style={styles.input}
              type="number"
              min="0"
              value={form.quantity}
              onChange={(e) => setForm((f) => ({
                ...f,
                quantity: Math.max(0, Number(e.target.value)),
              }))}
            />
          </label>
        </div>

        <div>
          <label>Available
            <input
              style={styles.input}
              type="number"
              min="0"
              value={form.available}
              onChange={(e) => setForm((f) => ({
                ...f,
                available: Math.max(0, Math.min(form.quantity, Number(e.target.value))),
              }))}
            />
          </label>
        </div>

        <div style={styles.buttonRow}>
          <button type="submit" style={styles.button}>
            {form.id ? "Update Item" : "Add Item"}
          </button>
          {form.id && (
            <button type="button" onClick={resetForm} style={styles.secondary}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <table style={styles.table}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Qty</th>
            <th>Available</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items && items.length > 0 ? (
            items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.category || "-"}</td>
                <td>{item.quantity}</td>
                <td>{item.available}</td>
                <td>
                  <button onClick={() => handleEdit(item)} style={styles.smallButton}>
                    Edit
                  </button>
                  <button onClick={() => handleDelete(item.id)} style={styles.smallDanger}>
                    Delete
                  </button>
                  {/* ✅ NEW QR BUTTON */}
                  <button 
                    onClick={() => handleShowQR(item.id)} 
                    style={styles.qrButton}
                    title="Generate QR Code"
                  >
                    QR
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" style={{ textAlign: "center", padding: "20px" }}>
                No items found
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* ✅ NEW QR MODAL */}
      {showQR && (
        <div style={styles.qrModalOverlay}>
          <div style={styles.qrModal}>
            <button onClick={closeQR} style={styles.closeButton}>×</button>
            <h3>QR Code: {showQR.itemName}</h3>
            <div style={styles.qrContainer}>
              <QRCode value={showQR.qrData} size={200} />
            </div>
            <p style={styles.qrText}>
              Scan to borrow/return<br/>
              Data: <code>{showQR.qrData}</code>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: {
    marginTop: "24px",
    padding: "16px",
    border: "1px solid #ddd",
    borderRadius: "8px",
  },
  form: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "12px",
    marginBottom: "16px",
  },
  input: {
    width: "100%",
    padding: "6px",
    marginTop: "4px",
    borderRadius: "4px",
    border: "1px solid #ccc",
  },
  buttonRow: {
    gridColumn: "1 / -1",
    display: "flex",
    gap: "8px",
  },
  button: {
    padding: "8px 12px",
    backgroundColor: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  secondary: {
    padding: "8px 12px",
    backgroundColor: "#eee",
    color: "#333",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  searchRow: {
    display: "flex",
    gap: "8px",
    marginBottom: "16px",
    alignItems: "center",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    marginTop: "8px",
  },
  smallButton: {
    padding: "4px 8px",
    marginRight: "4px",
    backgroundColor: "#1976d2",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  smallDanger: {
    padding: "4px 8px",
    marginRight: "4px",
    backgroundColor: "#d32f2f",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  // ✅ NEW QR STYLES
  qrButton: {
    padding: "4px 8px",
    backgroundColor: "#4caf50",
    color: "#fff",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
    fontSize: "0.8rem",
  },
  qrModalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  qrModal: {
    background: "#333",
    padding: "24px",
    borderRadius: "12px",
    textAlign: "center",
    maxWidth: "400px",
    color: "white",
    position: "relative",
  },
  qrContainer: {
    margin: "16px 0",
    padding: "16px",
    background: "white",
    borderRadius: "8px",
  },
  closeButton: {
    position: "absolute",
    top: "12px",
    right: "16px",
    background: "none",
    border: "none",
    color: "white",
    fontSize: "24px",
    cursor: "pointer",
  },
  qrText: {
    marginTop: "12px",
    fontSize: "14px",
    opacity: 0.9,
  },
};

export default InventoryList;