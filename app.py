
from flask import Flask, render_template, request, jsonify
import sqlite3
from datetime import date

app = Flask(__name__)

DB_NAME = "expenses.db"


def get_db():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                amount REAL NOT NULL,
                category TEXT NOT NULL,
                expense_date TEXT NOT NULL
            )
        """)


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/expenses", methods=["GET"])
def get_expenses():
    with get_db() as conn:
        rows = conn.execute(
            "SELECT * FROM expenses ORDER BY expense_date DESC, id DESC"
        ).fetchall()

    return jsonify([dict(row) for row in rows])


@app.route("/api/expenses", methods=["POST"])
def add_expense():
    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    expense_date = str(data.get("expense_date", "")).strip()

    try:
        amount = float(data.get("amount"))
    except (TypeError, ValueError):
        return jsonify({"error": "Enter a valid amount."}), 400

    if not title or not category or not expense_date:
        return jsonify({"error": "Please fill in all fields."}), 400

    if not (0 < amount < float("inf")):
        return jsonify({"error": "Amount must be greater than zero."}), 400

    try:
        date.fromisoformat(expense_date)
    except ValueError:
        return jsonify({"error": "Enter a valid date."}), 400

    with get_db() as conn:
        cursor = conn.execute(
            """INSERT INTO expenses (title, amount, category, expense_date)
               VALUES (?, ?, ?, ?)""",
            (title, amount, category, expense_date)
        )
        expense_id = cursor.lastrowid

    return jsonify({"message": "Expense added successfully!", "id": expense_id}), 201


@app.route("/api/expenses/<int:expense_id>", methods=["PUT"])
def update_expense(expense_id):
    data = request.get_json(silent=True) or {}

    title = str(data.get("title", "")).strip()
    category = str(data.get("category", "")).strip()
    expense_date = str(data.get("expense_date", "")).strip()

    try:
        amount = float(data.get("amount"))
    except (TypeError, ValueError):
        return jsonify({"error": "Enter a valid amount."}), 400

    if not title or not category or not expense_date:
        return jsonify({"error": "Please fill in all fields."}), 400

    if not (0 < amount < float("inf")):
        return jsonify({"error": "Amount must be greater than zero."}), 400

    try:
        date.fromisoformat(expense_date)
    except ValueError:
        return jsonify({"error": "Enter a valid date."}), 400

    with get_db() as conn:
        cursor = conn.execute(
            """UPDATE expenses
               SET title=?, amount=?, category=?, expense_date=?
               WHERE id=?""",
            (title, amount, category, expense_date, expense_id)
        )

    if cursor.rowcount == 0:
        return jsonify({"error": "Expense not found."}), 404

    return jsonify({"message": "Expense updated successfully!"})


@app.route("/api/expenses/<int:expense_id>", methods=["DELETE"])
def delete_expense(expense_id):
    with get_db() as conn:
        cursor = conn.execute(
            "DELETE FROM expenses WHERE id=?",
            (expense_id,)
        )

    if cursor.rowcount == 0:
        return jsonify({"error": "Expense not found."}), 404

    return jsonify({"message": "Expense deleted successfully!"})


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
