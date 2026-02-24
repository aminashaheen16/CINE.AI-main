from fastapi import APIRouter, Depends, HTTPException
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import or_
from ..models import Movie as MovieModel
from ..schemas import Movie
from ..database import get_db
from ..services.tmdb_service import tmdb_service

router = APIRouter(
    prefix="/movies",
    tags=["Movies"]
)

@router.get("/", response_model=List[Movie])
def get_movies(skip: int = 0, limit: int = 20, db: Session = Depends(get_db)):
    from ..data_loader import movie_loader
    
    movies = movie_loader.get_movies(limit=limit, skip=skip)
    
    # Batch fetch posters
    titles = [m.get("Title") for m in movies if m.get("Title")]
    poster_map = tmdb_service.get_movie_posters_bulk(titles, db)

    results = []
    for m in movies:
        movie_dict = {
            "Title": m.get("Title", ""),
            "Genre": m.get("Genre", ""),
            "Year": float(m.get("Year", 0)),
            "Rating": float(m.get("Rating", 0)),
            "Description": m.get("Description", ""),
            "Image": poster_map.get(m.get("Title"), None),
            "TrailerKey": None
        }
        results.append(movie_dict)
    return results

@router.get("/search", response_model=List[Movie])
def search_movies(query: str, limit: int = 20, db: Session = Depends(get_db)):
    from ..data_loader import movie_loader
    
    movies = movie_loader.search_movies(query)[:limit]
    
    # Batch fetch posters
    titles = [m.get("Title") for m in movies if m.get("Title")]
    poster_map = tmdb_service.get_movie_posters_bulk(titles, db)

    results = []
    for m in movies:
        movie_dict = {
            "Title": m.get("Title", ""),
            "Genre": m.get("Genre", ""),
            "Year": float(m.get("Year", 0)),
            "Rating": float(m.get("Rating", 0)),
            "Description": m.get("Description", ""),
            "Image": poster_map.get(m.get("Title"), None)
        }
        results.append(movie_dict)
    return results

@router.get("/filter", response_model=List[Movie])
def filter_movies(
    genre: Optional[str] = None,
    min_year: Optional[int] = None,
    max_year: Optional[int] = None,
    min_rating: Optional[float] = None,
    limit: int = 20,
    query: Optional[str] = None,
    db: Session = Depends(get_db)
):
    # Use CSV data loader for faster response (hybrid approach)
    from ..data_loader import movie_loader
    
    movies = movie_loader.filter_movies(
        genre=genre,
        min_year=min_year,
        max_year=max_year,
        min_rating=min_rating,
        limit=limit,
        query=query
    )
    
    # Add TMDB posters to results
    titles = [m.get("Title") for m in movies if m.get("Title")]
    poster_map = tmdb_service.get_movie_posters_bulk(titles, db)

    results = []
    for m in movies:
        movie_dict = {
            "Title": m.get("Title", ""),
            "Genre": m.get("Genre", ""),
            "Year": float(m.get("Year", 0)),
            "Rating": float(m.get("Rating", 0)),
            "Description": m.get("Description", ""),
            "Image": poster_map.get(m.get("Title"), None)
        }
        results.append(movie_dict)
    return results

@router.get("/{title}", response_model=Movie)
def get_movie_details(title: str, db: Session = Depends(get_db)):
    from ..data_loader import movie_loader
    
    m = movie_loader.get_movie_by_title(title)
    
    if not m:
        raise HTTPException(status_code=404, detail="Movie not found")
        
    return {
        "Title": m.get("Title", ""),
        "Genre": m.get("Genre", ""),
        "Year": float(m.get("Year", 0)),
        "Rating": float(m.get("Rating", 0)),
        "Description": m.get("Description", ""),
        "Image": tmdb_service.get_movie_poster(m.get("Title", ""), db),
        "TrailerKey": tmdb_service.get_movie_trailer(m.get("Title", ""))
    }

