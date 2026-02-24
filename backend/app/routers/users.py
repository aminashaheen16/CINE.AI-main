from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Request
import shutil
import os
from datetime import datetime
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas, auth

router = APIRouter(
    prefix="/users",
    tags=["User Actions"]
)

@router.put("/me", response_model=schemas.UserResponse)
def update_profile(
    user_update: schemas.UserUpdate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    if user_update.full_name is not None:
        current_user.full_name = user_update.full_name
    if user_update.avatar_url is not None:
        current_user.avatar_url = user_update.avatar_url
    if user_update.password:
        current_user.hashed_password = auth.get_password_hash(user_update.password)
    
    db.commit()
    db.refresh(current_user)
    return current_user

@router.post("/avatar")
async def upload_avatar(
    request: Request,
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Ensure uploads directory exists
    if not os.path.exists("uploads"):
        os.makedirs("uploads")
        
    file_extension = os.path.splitext(file.filename)[1]
    file_name = f"user_{current_user.id}_{int(datetime.now().timestamp())}{file_extension}"
    file_path = os.path.join("uploads", file_name)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Update user record
    base_url = str(request.base_url).rstrip('/')
    current_user.avatar_url = f"{base_url}/uploads/{file_name}"
    db.commit()
    db.refresh(current_user)
    
    return {"avatar_url": current_user.avatar_url}

@router.post("/favorites", response_model=schemas.FavoriteResponse)
def add_favorite(
    favorite: schemas.FavoriteCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Check if already exists
    existing = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id,
        models.Favorite.movie_title == favorite.movie_title
    ).first()
    
    if existing:
        return existing
        
    db_fav = models.Favorite(user_id=current_user.id, movie_title=favorite.movie_title)
    db.add(db_fav)
    db.commit()
    db.refresh(db_fav)
    return db_fav

@router.get("/favorites", response_model=List[schemas.Movie])
def get_favorites(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from ..services.tmdb_service import tmdb_service
    from ..data_loader import movie_loader
    
    favorite_titles = [f.movie_title for f in current_user.favorites]
    # Batch fetch posters
    poster_map = tmdb_service.get_movie_posters_bulk(favorite_titles, db)
    
    fav_movies = []
    
    for title in favorite_titles:
        movie = movie_loader.get_movie_by_title(title)
        if movie:
            # Add poster
            movie['Image'] = poster_map.get(title)
            fav_movies.append(movie)
            
    return fav_movies


@router.delete("/favorites/{movie_title}")
def remove_favorite(
    movie_title: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db_fav = db.query(models.Favorite).filter(
        models.Favorite.user_id == current_user.id,
        models.Favorite.movie_title == movie_title
    ).first()
    
    if not db_fav:
        raise HTTPException(status_code=404, detail="Favorite not found")
        
    db.delete(db_fav)
    db.commit()
    return {"message": "Deleted successfully"}

@router.post("/watchlist", response_model=schemas.WatchlistResponse)
def add_to_watchlist(
    item: schemas.WatchlistCreate,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    existing = db.query(models.Watchlist).filter(
        models.Watchlist.user_id == current_user.id,
        models.Watchlist.movie_title == item.movie_title
    ).first()
    if existing:
        return existing
    db_item = models.Watchlist(user_id=current_user.id, movie_title=item.movie_title)
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

@router.get("/watchlist", response_model=List[schemas.Movie])
def get_watchlist(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from ..services.tmdb_service import tmdb_service
    from ..data_loader import movie_loader

    titles = [i.movie_title for i in current_user.watchlist]
    # Batch fetch posters
    poster_map = tmdb_service.get_movie_posters_bulk(titles, db)

    movies = []
    for title in titles:
        m = movie_loader.get_movie_by_title(title)
        if m:
            m['Image'] = poster_map.get(title)
            movies.append(m)
    return movies

@router.delete("/watchlist/{movie_title}")
def remove_from_watchlist(
    movie_title: str,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db_item = db.query(models.Watchlist).filter(
        models.Watchlist.user_id == current_user.id,
        models.Watchlist.movie_title == movie_title
    ).first()
    if not db_item:
        raise HTTPException(status_code=404, detail="Not in watchlist")
    db.delete(db_item)
    db.commit()
    return {"message": "Removed from watchlist"}

@router.post("/history")
def add_to_history(
    favorite: schemas.FavoriteCreate, # Reusing simple title schema
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    existing = db.query(models.WatchHistory).filter(
        models.WatchHistory.user_id == current_user.id,
        models.WatchHistory.movie_title == favorite.movie_title
    ).first()
    
    if existing:
        existing.watched_at = datetime.utcnow()
    else:
        db_history = models.WatchHistory(user_id=current_user.id, movie_title=favorite.movie_title)
        db.add(db_history)
        
    db.commit()
    return {"message": "History updated"}

@router.delete("/me")
def delete_account(
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db.delete(current_user)
    db.commit()
    return {"message": "Account deleted successfully"}

