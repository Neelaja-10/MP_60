import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import QrScanner from "react-qr-scanner";  // Install: npm install react-qr-scanner
import { API_BASE_URL } from "../config";  // or "./config"

function QrScanner({ auth }) {
  const [scanResult, setScanResult] = useState(null);
  const [error, setError] = useState("");
  const [scanning, setScanning] = useState(true);
  const navigate = useNavigate();
  const { itemId } = useParams();

  const handleScan = useCallback((result) => {
    if (result) {
      setScanResult(result);
      setScanning(false);
      
      // Parse LAB_ITEM:1:Microscope
      const match = result.text.match(/LAB_ITEM:(\d+):(.*)/);
      if (match) {
        const itemId = parseInt(match[1]);
        const itemName = match[2];
        handleItemAction(itemId, itemName);
      }
    }
  }, []);

  const handleItemAction = async (itemId, itemName) => {
    try {
      // Check current availability
      const res = await axios.get(`http://${API_BASE_URL}/api/items/${itemId}`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      
      const item = res.data;
      
      if (item.available > 0) {
        // Borrow item
        await axios.post("http://${API_BASE_URL}/api/borrow", {
          userId: auth.userId,
          itemId: itemId
        }, {
          headers: { Authorization: `Bearer ${auth.token}` }
        });
        alert(`✅ Borrowed: ${itemName}`);
      } else {
        // Return item
        await axios.post("http://${API_BASE_URL}/api/return", {
          userId: auth.userId,
          itemId: itemId
        }, {
          headers: { Authorization: `Bearer ${auth.token}` }
        });
        alert(`✅ Returned: ${itemName}`);
      }
      
      navigate("/");  // Back to inventory
    } catch (err) {
      setError(err.response?.data?.error || "Scan failed");
    }
  };

  const handleError = (err) => {
    setError("Camera error. Try again.");
  };

  return (
    <div style={styles.container}>
      <h2>📱 QR Scanner</h2>
      
      {scanning && (
        <>
          <div style={styles.scannerContainer}>
            <QrScanner
              delay={300}
              onError={handleError}
              onScan={handleScan}
              style={{ width: "100%" }}
            />
          </div>
          <div style={styles.instructions}>
            <p>🔦 Point camera at item QR code</p>
            <p>📱 Auto-detects borrow/return</p>
          </div>
        </>
      )}
      
      {scanResult && !scanning && (
        <div style={styles.result}>
          <h3>✅ Scan Complete!</h3>
          <p><strong>Item:</strong> {scanResult.text}</p>
        </div>
      )}
      
      {error && (
        <div style={styles.error}>
          {error}
          <button onClick={() => { setError(""); setScanning(true); }} style={styles.retryButton}>
            Retry Scan
          </button>
        </div>
      )}
      
      <div style={styles.buttons}>
        <button onClick={() => navigate("/")} style={styles.backButton}>
          ← Back to Inventory
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    padding: "40px 20px",
    maxWidth: "600px",
    margin: "0 auto",
    textAlign: "center",
    minHeight: "100vh",
    background: "#1a1a1a",
    color: "white",
  },
  scannerContainer: {
    margin: "20px 0",
    borderRadius: "12px",
    overflow: "hidden",
    boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
  },
  instructions: {
    margin: "20px 0",
    fontSize: "18px",
  },
  result: {
    margin: "40px 0",
    padding: "24px",
    background: "#2d5a2d",
    borderRadius: "12px",
  },
  error: {
    margin: "40px 0",
    padding: "24px",
    background: "#5a2d2d",
    borderRadius: "12px",
    color: "white",
  },
  retryButton: {
    marginTop: "12px",
    padding: "12px 24px",
    background: "#4caf50",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
  },
  buttons: {
    marginTop: "40px",
  },
  backButton: {
    padding: "12px 24px",
    background: "#1976d2",
    color: "white",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
  },
};

export default QrScanner;
