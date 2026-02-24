import sys
import os
import pandas as pd

# Add the current directory to sys.path so we can import 'app'
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal, engine
from app.models import Movie, Base

CSV_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../movies_clean_final.csv"))

def import_movies():
    print(f"Reading movies from {CSV_PATH}...")
    if not os.path.exists(CSV_PATH):
        print(f"CSV file not found at {CSV_PATH}")
        return

    df = pd.read_csv(CSV_PATH)
    df.fillna("", inplace=True)
    
    # Ensure tables are created
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        count = 0
        total = len(df)
        print(f"Importing {total} movies...")
        
        for index, row in df.iterrows():
            try:
                # Check if movie already exists to avoid duplicates
                existing = db.query(Movie).filter(Movie.Title == row['Title']).first()
                if existing:
                    continue
                    
                movie = Movie(
                    Title=row['Title'],
                    Genre=row['Genre'],
                    Year=int(float(row['Year'])) if row['Year'] != "" else 0,
                    Rating=float(row['Rating']) if row['Rating'] != "" else 0.0,
                    Description=row['Description']
                )
                db.add(movie)
                count += 1
                
                # Commit in batches
                if count % 100 == 0:
                    db.commit()
                    print(f"Imported {count}/{total} movies...")
            except Exception as e:
                print(f"Error at index {index}: {e}")
                db.rollback()
                continue
        
        db.commit()
        print(f"Finished! Imported {count} new movies.")
    except Exception as e:
        print(f"Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    import_movies()
