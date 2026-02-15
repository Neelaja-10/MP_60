import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../config";  // ✅ Your config

function Login({ onLogin }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("admin");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();  // ✅ Prevents page reload (GET request)
    setLoading(true);
    setError("");

    try {
      console.log("🔐 Logging in...", username);
      
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",  // ✅ CRITICAL: POST not GET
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
        navigate("/labs");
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
      <div style={styles.formCard}>
        <h1 style={styles.title}>🧪 Smart Lab Inventory</h1>
        <p style={styles.subtitle}>admin / admin</p>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>
          
          <div style={styles.inputGroup}>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={styles.input}
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            disabled={loading}
            style={{...styles.button, opacity: loading ? 0.7 : 1}}
          >
            {loading ? "🔄 Logging in..." : "🚀 Login"}
          </button>
        </form>
        
        {error && <div style={styles.error}>{error}</div>}
        
        <div style={styles.footer}>
          <p>4 Labs Ready: Chemistry | Physics | Electronics | Mechanics</p>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#1a1a1a",
    padding: "20px",
    fontFamily: "system-ui, sans-serif"
  },
  formCard: {
    background: "linear-gradient(145deg, #2a2a2a, #1f1f1f)",
    padding: "48px",
    borderRadius: "24px",
    boxShadow: "0 20px 40px rgba(0,0,0,0.5)",
    width: "100%",
    maxWidth: "400px",
    textAlign: "center",
    border: "1px solid #444"
  },
  title: {
    fontSize: "32px",
    color: "#4caf50",
    margin: "0 0 8px 0",
    fontWeight: "bold"
  },
  subtitle: {
    color: "#ccc",
    margin: "0 0 32px 0",
    fontSize: "16px"
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "20px"
  },
  inputGroup: {
    position: "relative"
  },
  input: {
    width: "100%",
    padding: "16px 20px",
    background: "#333",
    border: "2px solid #555",
    borderRadius: "12px",
    color: "white",
    fontSize: "16px",
    transition: "border-color 0.3s"
  },
  button: {
    padding: "16px",
    background: "linear-gradient(145deg, #4caf50, #45a049)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "18px",
    fontWeight: "bold",
    cursor: "pointer",
    transition: "all 0.3s"
  },
  error: {
    background: "#f44336",
    color: "white",
    padding: "12px",
    borderRadius: "8px",
    marginTop: "16px"
  },
  footer: {
    marginTop: "32px",
    color: "#999",
    fontSize: "14px"
  }
};

export default Login;
