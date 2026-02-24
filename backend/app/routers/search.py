from fastapi import APIRouter, HTTPException
from typing import List, Optional
from app.database import DB

router = APIRouter(prefix="/api/search", tags=["search"])

@router.get("/")
def search_movies(
    query: str,
    genre: Optional[str] = None,
    min_year: Optional[int] = None,
    max_year: Optional[int] = None,
    limit: int = 10
):
    try:
        results = DB.search_movies(
            query=query,
            genre=genre,
            min_year=min_year,
            max_year=max_year,
            limit=limit
        )
        return {"data": results, "count": len(results)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
