
import sqlite3
from pathlib import Path

db_path = Path(__file__).resolve().parent / "civora.db"

columns = {
    "identity_status": "VARCHAR(30) NOT NULL DEFAULT 'not_started'",
    "identity_provider": "VARCHAR(50)",
    "identity_reference": "VARCHAR(120)",
    "identity_verified_at": "DATETIME",
    "identity_consent_at": "DATETIME",
    "identity_consent_version": "VARCHAR(30)",
}

connection = sqlite3.connect(db_path)

try:
    existing = {
        row[1]
        for row in connection.execute("PRAGMA table_info(users)").fetchall()
    }

    if not existing:
        raise RuntimeError(
            "The users table was not found. Check the database path."
        )

    for column, definition in columns.items():
        if column not in existing:
            connection.execute(
                f"ALTER TABLE users ADD COLUMN {column} {definition}"
            )
            print(f"Added: {column}")
        else:
            print(f"Already exists: {column}")

    connection.commit()
    print("\nCIVORA identity migration completed.")

finally:
    connection.close()
