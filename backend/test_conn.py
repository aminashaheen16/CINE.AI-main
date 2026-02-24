import psycopg2
import os

url = "postgresql://postgres.rqewnaedasvdwnphldxt:amina164@aws-1-eu-west-1.pooler.supabase.com:5432/postgres"

try:
    conn = psycopg2.connect(url)
    print("Connection successful!")
    conn.close()
except Exception as e:
    print(f"Connection failed: {e}")
