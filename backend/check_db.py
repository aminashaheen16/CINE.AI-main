from sqlalchemy import inspect
from app.database import engine

inspector = inspect(engine)
tables = inspector.get_table_names()
print(f"Tables: {tables}")

required_tables = ["users", "favorites", "watchlist", "ratings", "history", "conversations", "chat_messages"]
missing = [t for t in required_tables if t not in tables]

if missing:
    print(f"MISSING TABLES: {missing}")
else:
    print("All required tables exist.")
