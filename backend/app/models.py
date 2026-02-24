from sqlalchemy import Column, Integer, String, ForeignKey, Float, DateTime
from sqlalchemy.orm import relationship
from .database import Base
from datetime import datetime

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    full_name = Column(String, nullable=True)
    avatar_url = Column(String, nullable=True) # URL to profile photo
    created_at = Column(DateTime, default=datetime.utcnow)

    favorites = relationship("Favorite", back_populates="user")
    ratings = relationship("Rating", back_populates="user")
    history = relationship("WatchHistory", back_populates="user")
    chat_messages = relationship("ChatMessage", back_populates="user")
    conversations = relationship("Conversation", back_populates="user")
    watchlist = relationship("Watchlist", back_populates="user")

class Favorite(Base):
    __tablename__ = "favorites"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    movie_title = Column(String, index=True) # Storing title as link to CSV
    added_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="favorites")

class Watchlist(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    movie_title = Column(String, index=True)
    added_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="watchlist")

class Rating(Base):
    __tablename__ = "ratings"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    movie_title = Column(String, index=True)
    rating = Column(Float)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="ratings")

class WatchHistory(Base):
    __tablename__ = "history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    movie_title = Column(String, index=True)
    watched_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="history")

class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, default="New Conversation")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="conversations")
    messages = relationship("ChatMessage", back_populates="conversation", cascade="all, delete-orphan")

class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    conversation_id = Column(Integer, ForeignKey("conversations.id"), nullable=True)
    role = Column(String) # 'user', 'assistant', or 'system'
    content = Column(String)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="chat_messages")
    conversation = relationship("Conversation", back_populates="messages")

class MoviePosterCache(Base):
    __tablename__ = "movie_posters"

    id = Column(Integer, primary_key=True, index=True)
    movie_title = Column(String, unique=True, index=True)
    poster_url = Column(String)
    last_updated = Column(DateTime, default=datetime.utcnow)

class Movie(Base):
    __tablename__ = "movies"

    id = Column(Integer, primary_key=True, index=True)
    Title = Column(String, unique=True, index=True)
    Genre = Column(String, index=True)
    Year = Column(Integer, index=True)
    Rating = Column(Float, index=True)
    Description = Column(String)
    Image = Column(String, nullable=True) # TMDB poster path
    TrailerKey = Column(String, nullable=True) # YouTube key


