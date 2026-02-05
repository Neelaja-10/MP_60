from flask import Flask, request, jsonify
from flask_cors import CORS
from models import init_db, get_db

app = Flask(__name__)
CORS(app)

# Initialize database and seed admin user
init_db()


# -------- LOGIN --------
@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    username = data.get("username")
    password = data.get("password")

    conn = get_db()
    cur = conn.cursor()

    # Debug: print all users so you can check admin exists
    cur.execute("SELECT id, username, password, role FROM users")
    print("USERS:", cur.fetchall())

    cur.execute(
        "SELECT id, role FROM users WHERE username=? AND password=?",
        (username, password),
    )
    row = cur.fetchone()
    conn.close()

    if not row:
        return jsonify({"error": "Invalid credentials"}), 401

    return jsonify(
        {
            "token": f"token-{row['id']}",
            "userId": row["id"],
            "role": row["role"],
        }
    )


# -------- ITEMS (INVENTORY) --------
@app.route("/api/items", methods=["GET"])
def list_items():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT * FROM items")
    items = [dict(row) for row in cur.fetchall()]
    conn.close()
    return jsonify(items)


@app.route("/api/items", methods=["POST"])
def add_item():
    data = request.json
    
    # VALIDATION: Available cannot exceed Quantity
    if data["available"] > data["quantity"]:
        return jsonify({"error": "Available cannot exceed Quantity"}), 400
    
    # VALIDATION: Both must be non-negative
    if data["quantity"] < 0 or data["available"] < 0:
        return jsonify({"error": "Quantity and Available must be 0 or more"}), 400
    
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "INSERT INTO items(name, category, quantity, available) VALUES (?,?,?,?)",
        (data["name"], data.get("category", ""), data["quantity"], data["available"]),
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "Item added"}), 201


@app.route("/api/items/<int:item_id>", methods=["PUT"])
def update_item(item_id):
    data = request.json
    
    # VALIDATION: Available cannot exceed Quantity
    if data["available"] > data["quantity"]:
        return jsonify({"error": "Available cannot exceed Quantity"}), 400
    
    # VALIDATION: Both must be non-negative
    if data["quantity"] < 0 or data["available"] < 0:
        return jsonify({"error": "Quantity and Available must be 0 or more"}), 400
    
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE items
        SET name = ?, category = ?, quantity = ?, available = ?
        WHERE id = ?
        """,
        (
            data["name"],
            data.get("category", ""),
            data["quantity"],
            data["available"],
            item_id,
        ),
    )
    conn.commit()
    conn.close()
    return jsonify({"status": "Item updated"})


@app.route("/api/items/<int:item_id>", methods=["DELETE"])
def delete_item(item_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM items WHERE id = ?", (item_id,))
    conn.commit()
    conn.close()
    return jsonify({"status": "Item deleted"})


@app.route("/api/items/search", methods=["GET"])
def search_items():
    q = request.args.get("q", "")
    conn = get_db()
    cur = conn.cursor()
    cur.execute(
        "SELECT * FROM items WHERE name LIKE ? OR category LIKE ?",
        (f"%{q}%", f"%{q}%"),
    )
    items = [dict(row) for row in cur.fetchall()]
    conn.close()
    return jsonify(items)


# -------- QR CODE ENDPOINT (NEW!) --------
@app.route("/api/items/<int:item_id>/qr", methods=["GET"])
def get_qr(item_id):
    """Generate QR data for item scanning"""
    conn = get_db()
    cur = conn.cursor()
    cur.execute("SELECT name, id FROM items WHERE id = ?", (item_id,))
    item = cur.fetchone()
    conn.close()
    
    if not item:
        return jsonify({"error": "Item not found"}), 404
    
    # QR contains item ID for scanning
    qr_data = f"LAB_ITEM:{item['id']}:{item['name']}"
    
    return jsonify({
        "itemId": item['id'],
        "itemName": item['name'],
        "qrData": qr_data,
        "scanUrl": f"http://localhost:5173/scan/{item['id']}"
    })


# -------- BOOKING (BORROW / RETURN) --------
@app.route("/api/borrow", methods=["POST"])
def borrow_item():
    data = request.json
    user_id = data["userId"]
    item_id = data["itemId"]

    conn = get_db()
    cur = conn.cursor()

    # Check item exists and get current state
    cur.execute("SELECT quantity, available FROM items WHERE id = ?", (item_id,))
    row = cur.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Item not found"}), 404
    
    current_available = row["available"]
    
    # VALIDATION: Must have availability
    if current_available <= 0:
        conn.close()
        return jsonify({"error": "Not available"}), 400

    # Decrease available count
    cur.execute("UPDATE items SET available = available - 1 WHERE id = ?", (item_id,))

    # Log transaction
    cur.execute(
        "INSERT INTO transactions(user_id, item_id, action, date) "
        "VALUES (?,?,?,datetime('now'))",
        (user_id, item_id, "borrow"),
    )

    conn.commit()
    conn.close()
    return jsonify({"status": "borrowed", "newAvailable": current_available - 1})


@app.route("/api/return", methods=["POST"])
def return_item():
    data = request.json
    user_id = data["userId"]
    item_id = data.get("itemId") or data.get("ItemId")

    if not item_id:
        return jsonify({"error": "itemId required"}), 400

    conn = get_db()
    cur = conn.cursor()

    # Check item exists
    cur.execute("SELECT quantity, available FROM items WHERE id = ?", (item_id,))
    row = cur.fetchone()
    if not row:
        conn.close()
        return jsonify({"error": "Item not found"}), 404

    # Increase available count
    cur.execute("UPDATE items SET available = available + 1 WHERE id = ?", (item_id,))
    
    conn.commit()
    conn.close()
    return jsonify({"status": "returned"})


# -------- MAIN --------
if __name__ == "__main__":
    app.run(debug=True)