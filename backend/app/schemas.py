from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    password: Optional[str] = None

class Token(BaseModel):
    access_token: str
    token_type: str

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    
    class Config:
        from_attributes = True

# Movie Schemas
class Movie(BaseModel):
    Title: str
    Genre: str
    Year: float
    Rating: float
    Description: str
    
    # Extra fields for UI
    Image: Optional[str] = None
    Backdrop: Optional[str] = None
    MediaType: Optional[str] = None
    TrailerKey: Optional[str] = None

class MovieRecommendation(Movie):
    Reason: Optional[str] = None

# User Action Schemas
class FavoriteCreate(BaseModel):
    movie_title: str

class FavoriteResponse(BaseModel):
    id: int
    movie_title: str
    added_at: datetime
    
    class Config:
        from_attributes = True

class WatchlistCreate(BaseModel):
    movie_title: str

class WatchlistResponse(BaseModel):
    id: int
    movie_title: str
    added_at: datetime
    
    class Config:
        from_attributes = True

class RatingCreate(BaseModel):
    movie_title: str
    rating: float

class HistoryCreate(BaseModel):
    movie_title: str

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[int] = None
    context: Optional[str] = None
    image_url: Optional[str] = None # Base64 or URL

class ChatResponse(BaseModel):
    response: str
    conversation_id: int
    movie_preview: Optional[Movie] = None

class ChatMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    timestamp: datetime

    class Config:
        from_attributes = True

class ConversationResponse(BaseModel):
    id: int
    title: str
    updated_at: datetime

    class Config:
        from_attributes = True
