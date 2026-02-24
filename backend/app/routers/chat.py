from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session
from typing import Optional, List
import re
from ..schemas import ChatRequest, ChatResponse, ChatMessageResponse, ConversationResponse
from ..services.ai_service import ai_service
from ..database import get_db
from ..auth import get_current_user
from ..models import User, Favorite, ChatMessage, Conversation, Movie
from ..services.tmdb_service import tmdb_service

router = APIRouter(
    prefix="/chat",
    tags=["AI Chat"]
)

@router.get("/conversations", response_model=List[ConversationResponse])
def get_conversations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    return db.query(Conversation).filter(Conversation.user_id == current_user.id).order_by(Conversation.updated_at.desc()).all()

@router.get("/history/{conversation_id}", response_model=List[ChatMessageResponse])
def get_chat_history(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    history = db.query(ChatMessage).filter(
        ChatMessage.user_id == current_user.id,
        ChatMessage.conversation_id == conversation_id
    ).order_by(ChatMessage.timestamp.asc()).all()
    return history

@router.post("/", response_model=ChatResponse)
def chat_with_ai(
    request: ChatRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    user_context = request.context or ""
    
    # 1. Get or Create Conversation
    conv_id = request.conversation_id
    if not conv_id:
        conversation = Conversation(user_id=current_user.id, title=request.message[:30] + "...")
        db.add(conversation)
        db.commit()
        db.refresh(conversation)
        conv_id = conversation.id
    else:
        conversation = db.query(Conversation).filter(Conversation.id == conv_id, Conversation.user_id == current_user.id).first()
        if not conversation:
             raise HTTPException(status_code=404, detail="Conversation not found")
    
    # Update conversation timestamp
    from datetime import datetime
    conversation.updated_at = datetime.utcnow()

    # 2. Fetch history for this conversation
    history_records = db.query(ChatMessage)\
        .filter(ChatMessage.conversation_id == conv_id)\
        .order_by(ChatMessage.timestamp.asc())\
        .all()
    
    chat_history = [{"role": m.role, "content": m.content} for m in history_records]

    # 3. Save User Message
    user_msg = ChatMessage(user_id=current_user.id, conversation_id=conv_id, role='user', content=request.message)
    db.add(user_msg)
    db.commit()

    # 4. Enrich Context with DATASET and TRENDING info
    # Add User info
    if current_user.full_name:
        user_context += f"The user's name is {current_user.full_name}. "

    # Add Genre Summary (Sample lookup)
    user_context += "Our internal dataset contains movies from many genres like Action, Comedy, Drama, Horror, Sci-Fi. "

    # DETECTION: If user asks for a specific genre, fetch it
    # We can do a quick check for common keywords
    common_genres = ['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Animation']
    detected_genre = next((g for g in common_genres if g.lower() in request.message.lower()), None)
    
    if detected_genre:
        genre_movies = db.query(Movie).filter(Movie.Genre.ilike(f"%{detected_genre}%")).limit(10).all()
        titles = ", ".join([f"{m.Title} ({m.Year})" for m in genre_movies])
        user_context += f"Here are some {detected_genre} movies from our database: {titles}. "
    else:
        # Default samples
        dataset_samples = db.query(Movie).limit(10).all()
        dataset_titles = ", ".join([f"{m.Title} ({m.Genre})" for m in dataset_samples])
        user_context += f"Sample movies from our database: {dataset_titles}. "

    # Add Favorites
    favorites = db.query(Favorite).filter(Favorite.user_id == current_user.id).all()
    if favorites:
        fav_titles = ", ".join([f.movie_title for f in favorites])
        user_context += f"The user previously favorited: {fav_titles}. "

    # Add TMDB Trending movies
    try:
        trending = tmdb_service.get_trending("day")
        if trending:
            trending_titles = ", ".join([f"{m['Title']} (Trending)" for m in trending[:5]])
            user_context += f"Global TMDB Trending right now: {trending_titles}. "
    except:
        pass

    # 5. Get AI Response
    response = ai_service.get_chat_response(request.message, user_context, history=chat_history, image_url=request.image_url)

    # 6. Extract Movie Preview
    movie_preview = None
    matches = re.findall(r'"([^"]+)"', response)
    if not matches:
        matches = re.findall(r'\'([^\']+)\'', response) # Also try single quotes

    if matches:
        title_to_search = matches[0]
        # Search DB for preview
        m = db.query(Movie).filter(Movie.Title.ilike(title_to_search)).first()
        if m:
            movie_preview = {
                "Title": m.Title,
                "Genre": m.Genre,
                "Year": float(m.Year),
                "Rating": float(m.Rating),
                "Description": m.Description,
                "Image": m.Image or tmdb_service.get_movie_poster(m.Title, db)
            }

    # 7. Save AI Response
    try:
        ai_msg = ChatMessage(user_id=current_user.id, conversation_id=conv_id, role='assistant', content=response)
        db.add(ai_msg)
        db.commit()
    except Exception as e:
        print(f"Chat save error: {e}")
        db.rollback()

    return {"response": response, "movie_preview": movie_preview, "conversation_id": conv_id}

@router.delete("/conversation/{conversation_id}")
def delete_conversation(
    conversation_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    conv = db.query(Conversation).filter(Conversation.id == conversation_id, Conversation.user_id == current_user.id).first()
    if conv:
        db.delete(conv)
        db.commit()
    return {"message": "Conversation deleted"}
