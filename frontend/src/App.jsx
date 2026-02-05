import { useEffect, useState } from "react";
import axios from "axios";
import Login from "./components/Login";
import InventoryList from "./components/InventoryList";
import BookingPage from "./components/BookingPage";

function App() {
  const [auth, setAuth] = useState(null); // { token, userId, role }
  const [items, setItems] = useState([]);

  const loadItems = async (currentAuth) => {
    const headers = currentAuth?.token
      ? { Authorization: `Bearer ${currentAuth.token}` }
      : {};
    const res = await axios.get("http://localhost:5000/api/items", {
      headers,
    });
    setItems(res.data);
  };

  useEffect(() => {
    if (auth?.token) {
      loadItems(auth);
    }
  }, [auth]);

  if (!auth) {
    return <Login onLogin={setAuth} />;
  }

  return (
    <div style={{ padding: "16px", fontFamily: "sans-serif" }}>
      <h1>Smart Lab Inventory &amp; Booking System</h1>
      <p>Logged in as: {auth.role}</p>

      <InventoryList
        items={items}
        onItemsChange={setItems}
        auth={auth}
      />
      <BookingPage
        items={items}
        auth={auth}
        onItemsChange={setItems}
      />
    </div>
  );
}

export default App;