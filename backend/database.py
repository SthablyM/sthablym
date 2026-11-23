import sqlite3
from pathlib import Path

# Always use the database inside the backend folder
DATABASE = Path(__file__).resolve().parent / "sthablym.db"


def get_db_connection():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def create_tables():
    connection = get_db_connection()

    # Customer poster orders
    connection.execute("""
        CREATE TABLE IF NOT EXISTS orders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT NOT NULL,
            design_title TEXT NOT NULL,
            purchase_type TEXT NOT NULL,
            price REAL NOT NULL,
            business_name TEXT,
            category TEXT,
            colours TEXT,
            requirements TEXT,
            status TEXT NOT NULL DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Files attached to customer orders
    connection.execute("""
        CREATE TABLE IF NOT EXISTS order_attachments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            order_id INTEGER NOT NULL,
            original_filename TEXT NOT NULL,
            stored_filename TEXT NOT NULL,
            uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (order_id)
            REFERENCES orders (id)
            ON DELETE CASCADE
        )
    """)

    # Administrator accounts
    connection.execute("""
        CREATE TABLE IF NOT EXISTS admin_users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Business enquiries
    connection.execute("""
        CREATE TABLE IF NOT EXISTS enquiries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            email TEXT NOT NULL,
            phone TEXT,
            business_name TEXT,
            service TEXT NOT NULL,
            message TEXT NOT NULL,
            budget  TEXT,
            status TEXT NOT NULL DEFAULT 'New',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

        # Safely add budget column to existing enquiries table
    enquiry_columns = connection.execute(
        "PRAGMA table_info(enquiries)"
    ).fetchall()

    column_names = [column["name"] for column in enquiry_columns]

    if "budget" not in column_names:
        connection.execute(
            "ALTER TABLE enquiries ADD COLUMN budget TEXT"
        )

    connection.commit()
    connection.close()

if __name__ == "__main__":
    create_tables()
    print("STHABLYM database tables created successfully!")
