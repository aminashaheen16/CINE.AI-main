import os
import requests
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from ..models import MoviePosterCache
from datetime import datetime
from functools import lru_cache
import concurrent.futures

load_dotenv()

TMDB_API_KEY = os.getenv("TMDB_API_KEY")
TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500"

class TMDBService:
    def __init__(self):
        self.api_key = TMDB_API_KEY

    def _get(self, endpoint, params={}):
        if not self.api_key:
            return None
        params["api_key"] = self.api_key
        try:
            response = requests.get(f"{TMDB_BASE_URL}/{endpoint}", params=params)
            return response.json()
        except Exception as e:
            print(f"TMDB API Error: {e}")
            return None

    def get_movie_poster(self, title: str, db: Session):
        try:
            # 1. Check cache first
            cached = db.query(MoviePosterCache).filter(MoviePosterCache.movie_title == title).first()
            if cached and cached.poster_url:
                return cached.poster_url

            # 2. Fetch from TMDB
            data = self._get("search/movie", {"query": title})
            if data and data.get("results"):
                poster_path = data["results"][0].get("poster_path")
                if poster_path:
                    full_url = f"{TMDB_IMAGE_BASE_URL}{poster_path}"
                    # 3. Save to cache
                    new_cache = MoviePosterCache(movie_title=title, poster_url=full_url)
                    db.merge(new_cache)
                    db.commit()
                    return full_url
        except Exception as e:
            print(f"Error in get_movie_poster: {e}")
            db.rollback()
        return None

    def get_movie_posters_bulk(self, titles: list[str], db: Session):
        """
        Efficiently fetches posters for a list of titles.
        1. Checks DB cache for all titles at once.
        2. Identifies missing titles.
        3. Fetches missing titles in parallel from TMDB.
        4. Updates DB cache.
        5. Returns a dict {title: url}.
        """
        if not titles:
            return {}
            
        # 1. Check Cache
        cached_entries = db.query(MoviePosterCache).filter(MoviePosterCache.movie_title.in_(titles)).all()
        poster_map = {entry.movie_title: entry.poster_url for entry in cached_entries}
        
        missing_titles = [t for t in titles if t not in poster_map]
        
        if not missing_titles:
            return poster_map
            
        # 2. Fetch Missing in Parallel
        
        def fetch_poster_url(title):
            # Helper to just fetch URL, no DB ops here for thread safety
            try:
                data = self._get("search/movie", {"query": title})
                if data and data.get("results"):
                    poster_path = data["results"][0].get("poster_path")
                    if poster_path:
                        return title, f"{TMDB_IMAGE_BASE_URL}{poster_path}"
            except Exception:
                pass
            return title, None

        new_entries = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
            future_to_title = {executor.submit(fetch_poster_url, title): title for title in missing_titles}
            for future in concurrent.futures.as_completed(future_to_title):
                try:
                    result = future.result()
                    if result and result[1]:
                        title, url = result
                        poster_map[title] = url
                        new_entries.append(MoviePosterCache(movie_title=title, poster_url=url))
                except Exception as e:
                    print(f"Error fetching poster for {future_to_title[future]}: {e}")

        # 3. Update Cache in Bulk (Main Thread)
        if new_entries:
            try:
                # Use merge interactions or just add, since we checked existence.
                # But to be safe against race conditions, merge is better, or simplistic add.
                for entry in new_entries:
                    db.merge(entry)
                db.commit()
            except Exception as e:
                print(f"Error saving bulk posters: {e}")
                db.rollback()
                
        return poster_map

    def get_trending(self, time_window="day"):
        data = self._get(f"trending/all/{time_window}")
        return self._format_results(data)

    def get_popular(self, category="streaming"):
        if category == "streaming":
            # Using discover for streaming providers (e.g. Netflix)
            data = self._get("discover/movie", {"with_watch_providers": "8", "watch_region": "US"})
        elif category == "on_tv":
            data = self._get("tv/on_the_air")
        elif category == "for_rent":
            data = self._get("discover/movie", {"with_watch_monetization_types": "rent", "watch_region": "US"})
        elif category == "in_theatres":
            data = self._get("movie/now_playing")
        else:
            data = self._get("movie/popular")
        return self._format_results(data)

    def get_free_to_watch(self, type="movie"):
        endpoint = "discover/movie" if type == "movie" else "discover/tv"
        data = self._get(endpoint, {"with_watch_monetization_types": "free", "watch_region": "US"})
        return self._format_results(data)

    def get_latest_trailers(self):
        # Fetch upcoming movies and their videos
        upcoming = self._get("movie/upcoming")
        results = []
        if upcoming and upcoming.get("results"):
            for movie in upcoming["results"][:10]:
                videos = self._get(f"movie/{movie['id']}/videos")
                trailer = next((v for v in videos.get("results", []) if v["type"] == "Trailer" and v["site"] == "YouTube"), None)
                if trailer:
                    results.append({
                        "id": movie["id"],
                        "title": movie.get("title") or movie.get("name"),
                        "backdrop": f"https://image.tmdb.org/t/p/w1280{movie.get('backdrop_path')}",
                        "trailer_key": trailer["key"],
                        "poster": f"{TMDB_IMAGE_BASE_URL}{movie.get('poster_path')}"
                    })
        return results

    def get_movie_trailer(self, title: str):
        try:
            # First search for the movie to get ID
            data = self._get("search/movie", {"query": title})
            if data and data.get("results"):
                movie_id = data["results"][0]["id"]
                # Get videos for this movie ID
                videos = self._get(f"movie/{movie_id}/videos")
                if videos and videos.get("results"):
                    # Find the first YouTube trailer
                    trailer = next((v for v in videos["results"] if v["site"] == "YouTube" and v["type"] == "Trailer"), None)
                    if trailer:
                        return trailer["key"]
        except Exception as e:
            print(f"Error fetching trailer: {e}")
        return None

    def _format_results(self, data):
        if not data or not data.get("results"):
            return []
        formatted = []
        for item in data["results"]:
            formatted.append({
                "Title": item.get("title") or item.get("name"),
                "Genre": "TMDB", # Generic
                "Year": (item.get("release_date") or item.get("first_air_date") or "0000")[:4],
                "Rating": item.get("vote_average", 0),
                "Description": item.get("overview", ""),
                "Image": f"{TMDB_IMAGE_BASE_URL}{item.get('poster_path')}" if item.get('poster_path') else None,
                "Backdrop": f"https://image.tmdb.org/t/p/w1280{item.get('backdrop_path')}" if item.get('backdrop_path') else None,
                "MediaType": item.get("media_type")
            })
        return formatted

tmdb_service = TMDBService()
