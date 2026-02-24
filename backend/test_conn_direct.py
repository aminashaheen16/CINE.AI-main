import psycopg2
import os

url = "postgresql://postgres:amina164@db.rqewnaedasvdwnphldxt.supabase.co:5432/postgres"

try:
    conn = psycopg2.connect(url)
    print("Connection successful!")
    conn.close()
except Exception as e:
    print(f"Connection failed: {e}")
