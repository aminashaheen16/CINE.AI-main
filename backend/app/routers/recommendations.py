from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..auth import get_current_user
from ..models import User, Favorite, Movie as MovieModel
from ..schemas import Movie
from ..services.tmdb_service import tmdb_service
from collections import Counter

router = APIRouter(
    prefix="/recommendations",
    tags=["Recommendations"]
)

@router.get("/personalized", response_model=List[Movie])
def get_personalized_recommendations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    from ..models import Favorite, WatchHistory, Movie as MovieModel
    
    # 1. Get user favorites AND watch history
    favorites = db.query(Favorite).filter(Favorite.user_id == current_user.id).all()
    history = db.query(WatchHistory).filter(WatchHistory.user_id == current_user.id).all()
    
    seen_titles = [f.movie_title for f in favorites] + [h.movie_title for h in history]
    
    if not seen_titles:
        # Fallback: return top rated movies from dataset (using 7.0+ as we know the scale)
        movies = db.query(MovieModel).filter(MovieModel.Rating >= 7.0).order_by(MovieModel.Rating.desc()).limit(15).all()
    else:
        # 2. Extract genres from all seen movies
        all_seen_movies = db.query(MovieModel).filter(MovieModel.Title.in_(seen_titles)).all()
        
        seen_genres = []
        for m in all_seen_movies:
            if m.Genre:
                # Handle multiple genres (e.g., "Action, Thriller")
                genres = [g.strip() for g in m.Genre.split(',')]
                seen_genres.extend(genres)
        
        if not seen_genres:
            movies = db.query(MovieModel).order_by(MovieModel.Rating.desc()).limit(15).all()
        else:
            # 3. Find top genres (up to 3)
            counts = Counter(seen_genres)
            top_genres = [g for g, count in counts.most_common(3)]
            
            # 4. Recommend movies from these genres not already seen
            # We'll fetch a mix from the top 3 genres
            recommended = []
            for g in top_genres:
                genre_movies = db.query(MovieModel).filter(
                    MovieModel.Genre.ilike(f"%{g}%"),
                    ~MovieModel.Title.in_(seen_titles)
                ).order_by(MovieModel.Rating.desc()).limit(5).all()
                recommended.extend(genre_movies)
                
            # If still empty (e.g. they've seen EVERYTHING in those genres - unlikely with 100k movies)
            if not recommended:
                movies = db.query(MovieModel).order_by(MovieModel.Rating.desc()).limit(15).all()
            else:
                movies = recommended[:15]
    
    # 5. Format results
    # 5. Format results
    titles = [m.Title for m in movies]
    poster_map = tmdb_service.get_movie_posters_bulk(titles, db)

    results = []
    for m in movies:
        movie_dict = {
            "Title": m.Title,
            "Genre": m.Genre,
            "Year": float(m.Year),
            "Rating": float(m.Rating),
            "Description": m.Description,
            "Image": m.Image or poster_map.get(m.Title),
            "TrailerKey": m.TrailerKey
        }
        results.append(movie_dict)
        
    return results


