import pandas as pd
import os

# Path to the CSV file
CSV_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../movies_clean_final.csv"))

class MovieLoader:
    _instance = None
    df = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(MovieLoader, cls).__new__(cls)
            cls._instance.load_data()
        return cls._instance

    def load_data(self):
        print(f"Loading data from {CSV_PATH}...")
        try:
            self.df = pd.read_csv(CSV_PATH)
            # Ensure columns exist and fill NaNs
            self.df.fillna("", inplace=True)
            # Convert Year to numeric if needed, handle errors
            self.df['Year'] = pd.to_numeric(self.df['Year'], errors='coerce').fillna(0)
            self.df['Rating'] = pd.to_numeric(self.df['Rating'], errors='coerce').fillna(0)
            self.df['Title'] = self.df['Title'].astype(str).str.strip()
            print(f"Data loaded successfully! Total rows: {len(self.df)}")
            print(f"First 10 titles: {self.df['Title'].head(10).tolist()}")
        except Exception as e:
            print(f"Error loading data: {e}")
            self.df = pd.DataFrame(columns=["Title", "Genre", "Year", "Rating", "Description"])

    def get_movies(self, limit: int = 50, skip: int = 0):
        return self.df.iloc[skip : skip + limit].to_dict(orient="records")

    def search_movies(self, query: str):
        if not query:
            return []
        # Case insensitive search
        mask = self.df['Title'].str.contains(query, case=False, na=False)
        return self.df[mask].head(20).to_dict(orient="records")
    
    def filter_movies(self, genre=None, min_year=None, max_year=None, min_rating=None, limit=50, query=None):
        filtered = self.df
        if query:
            filtered = filtered[filtered['Title'].str.contains(query, case=False, na=False)]
        if genre and genre != "All":
            filtered = filtered[filtered['Genre'].str.contains(genre, case=False, na=False)]
        if min_year:
            filtered = filtered[filtered['Year'] >= min_year]
        if max_year:
            filtered = filtered[filtered['Year'] <= max_year]
        if min_rating:
            filtered = filtered[filtered['Rating'] >= min_rating]
            
        return filtered.head(limit).to_dict(orient="records")
    
    def get_movie_by_title(self, title: str):
        print(f"DEBUG: Searching for movie title: '{title}'")
        # Exact match logic or close enough
        match = self.df[self.df['Title'].str.lower().str.strip() == title.lower().strip()]
        if not match.empty:
            print(f"DEBUG: Found match: {match.iloc[0]['Title']}")
            return match.iloc[0].to_dict()
        print(f"DEBUG: No match found for '{title}'")
        return None

    def get_genre_summary(self):
        return self.df['Genre'].value_counts().to_dict()

movie_loader = MovieLoader()
