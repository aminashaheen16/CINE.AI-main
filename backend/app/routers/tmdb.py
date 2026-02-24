from fastapi import APIRouter, Depends, Query
from typing import List, Optional
from ..services.tmdb_service import tmdb_service

router = APIRouter(
    prefix="/tmdb",
    tags=["TMDB Features"]
)

@router.get("/trending")
def get_trending(window: str = "day"):
    return tmdb_service.get_trending(window)

@router.get("/popular")
def get_popular(category: str = "streaming"):
    return tmdb_service.get_popular(category)

@router.get("/free")
def get_free(type: str = "movie"):
    return tmdb_service.get_free_to_watch(type)

@router.get("/trailers")
def get_trailers():
    return tmdb_service.get_latest_trailers()

@router.get("/movie/{title}/videos")
def get_movie_videos(title: str):
    key = tmdb_service.get_movie_trailer(title)
    if not key:
        return []
    return [{"key": key}]

@router.get("/leaderboard")
def get_leaderboard():
    # Mock leaderboard data
    return [
        {"name": "Amina", "edits": 1245, "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Amina"},
        {"name": "Ali", "edits": 982, "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Ali"},
        {"name": "Sara", "edits": 854, "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Sara"},
        {"name": "Omar", "edits": 721, "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Omar"},
        {"name": "Laila", "edits": 645, "avatar": "https://api.dicebear.com/7.x/avataaars/svg?seed=Laila"},
    ]
