import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      console.log("🔐 Logging in...", username);
      
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password })
      });

      console.log("Response status:", response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log("✅ Login success:", data);
        onLogin(data);
        navigate("/labs", { replace: true });  // 👈 FORCE REDIRECT
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Login failed");
        console.error("❌ Login error:", errorData);
      }
    } catch (err) {
      setError("Network error - check backend");
      console.error("Network error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      {/* 👇 MAIN CENTERED CARD */}
      <div style={styles.formCard}>
        {/* 👇 TITLE - DEAD CENTER */}
        <div style={styles.titleContainer}>
          <h1 style={styles.title}>🧪 Smart Lab Inventory</h1>
        </div>
        
        {/* 👇 FORM - DEAD CENTER */}
        <form onSubmit={handleSubmit} style={styles.centeredForm}>
          <div style={styles.inputGroup}>
            <input
              type="text"
              placeholder="👤 Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>
          
          <div style={styles.inputGroup}>
            <input
              type="password"
              placeholder="🔑 Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            style={styles.button}
          >
            {loading ? "🔄 Logging in..." : "🚀 Login"}
          </button>
        </form>
        
        {error && <div style={styles.error}>{error}</div>}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",                    // 👈 FULL HEIGHT
    width: "100vw",                     // 👈 FULL WIDTH
    backgroundColor: "#000000",          // 👈 BLACK BG
    padding: "20px",
    margin: 0,
    position: "fixed",
    top: 0,
    left: 0,
    fontFamily: "system-ui, sans-serif"
  },
  formCard: {
    background: "#111111",               // 👈 BLACK CARD
    border: "2px solid #00ff41",         // 👈 GREEN BORDER
    padding: "60px 40px",
    borderRadius: "24px",
    boxShadow: "0 0 50px rgba(0,255,65,0.5)",  // 👈 GREEN GLOW
    width: "100%",
    maxWidth: "420px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",                // 👈 CENTER ALL CONTENT
    justifyContent: "center"
  },
  titleContainer: {
    marginBottom: "40px",
    width: "100%",
    display: "flex",
    justifyContent: "center",
    alignItems: "center"
  },
  title: {
    fontSize: "2.8rem",
    color: "#00ff41",                    // 👈 GREEN TEXT
    margin: 0,
    fontWeight: "bold",
    textShadow: "0 0 20px rgba(0,255,65,0.8)"  // 👈 GREEN GLOW
  },
  centeredForm: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",                // 👈 CENTER FORM
    gap: "25px",
    width: "100%"
  },
  inputGroup: {
    width: "320px"                       // 👈 FIXED WIDTH
  },
  input: {
    width: "100%",
    height: "55px",                      // 👈 FIXED HEIGHT
    padding: "0 25px",
    background: "#222222",
    border: "2px solid #333333",
    borderRadius: "12px",
    color: "#ffffff",
    fontSize: "1.1rem",
    outline: "none",
    textAlign: "center",
    transition: "all 0.3s",
    fontFamily: "system-ui, sans-serif"
  },
  button: {
    width: "320px",                      // 👈 SAME WIDTH AS INPUTS
    height: "60px",
    padding: "0",
    background: "#00ff41",               // 👈 GREEN BUTTON
    color: "#000000",
    border: "none",
    borderRadius: "15px",
    fontSize: "1.25rem",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s",
    opacity: 1
  },
  error: {
    background: "#220000",
    color: "#ff4444",
    padding: "12px 20px",
    borderRadius: "10px",
    marginTop: "20px",
    width: "100%",
    textAlign: "center",
    borderLeft: "4px solid #ff4444"
  }
};

export default Login;
