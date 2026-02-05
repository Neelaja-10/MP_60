import axios from "axios";

function BookingPage({ items, auth, onItemsChange }) {
  if (!auth) return null;

  const getHeaders = () =>
    auth?.token ? { Authorization: `Bearer ${auth.token}` } : {};

  const reloadItems = async () => {
    const res = await axios.get("http://localhost:5000/api/items", {
      headers: getHeaders(),
    });
    onItemsChange(res.data);
  };

  const handleBorrow = async (itemId) => {
    try {
      await axios.post(
        "http://localhost:5000/api/borrow",
        {
          userId: auth.userId,
          itemId,
        },
        { headers: getHeaders() }
      );
      await reloadItems();
    } catch (err) {
      console.error(err);
      alert("Error borrowing item");
    }
  };

  const handleReturn = async (itemId) => {
    try {
      await axios.post(
        "http://localhost:5000/api/return",
        {
          userId: auth.userId,
          itemId,
        },
        { headers: getHeaders() }
      );
      await reloadItems();
    } catch (err) {
      console.error(err);
      alert("Error returning item");
    }
  };

  return (
    <div style={{ marginTop: "24px" }}>
      <h2>Booking / Borrow-Return</h2>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Available</th>
            <th>Borrow</th>
            <th>Return</th>
          </tr>
        </thead>
        <tbody>
          {items && items.length > 0 ? (
            items.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.name}</td>
                <td>{item.available}</td>
                <td>
                  <button
                    onClick={() => handleBorrow(item.id)}
                    disabled={item.available <= 0}
                  >
                    Borrow
                  </button>
                </td>
                <td>
                  <button onClick={() => handleReturn(item.id)}>
                    Return
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>
                No items
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default BookingPage;