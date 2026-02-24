# CINE.AI - Project Summary

## Overview
**CINE.AI** is a cutting-edge movie discovery and recommendation platform that leverages artificial intelligence to provide a personalized cinematic experience. By combining a vast dataset of over 100,000 movies with the power of LLMs (Large Language Models), CINE.AI helps users overcome "choice paralysis" and find their next favorite film with ease.

## Key Features
- **AI Cinematic Chatbot**: An intelligent assistant powered by Groq (Llama 3.3) that suggests movies based on moods, specific scene descriptions, or complex queries.
- **Smart Personalized Recommendations**: Dynamic movie suggestions based on user favorites and watch history.
- **Unified Movie Search**: High-performance filtering and search capabilities across a massive dataset using in-memory Pandas optimization.
- **Rich Media Integration**: Full integration with TMDB API for high-resolution posters and YouTube trailers.
- **Persistent Collections**: User-specific "Favorites" and "Watchlist" sections with seamless management.
- **Multi-language Support**: Fully localized interface in English and Arabic.
- **User Profile Management**: Customizable profiles with avatar uploads and secure authentication.

## Technical Architecture
- **Frontend**: React (SPA), TailwindCSS, Framer Motion (Animations), Context API.
- **Backend**: FastAPI (Python), Pandas (Performance Data Loading), SQLAlchemy (ORM).
- **Database**: Supabase / PostgreSQL for user-related persistent data; SQLite for local development.
- **AI Services**: Groq Cloud API (Llama 3.3 70B) for lighting-fast NLP processing.
- **Media Services**: TMDB API for posters and metadata enrichment.
- **DevOps**: Fully containerized using Docker and Docker Compose.

## Project Vision
CINE.AI aims to redefine how cinéphiles interact with digital movie libraries, moving away from static lists toward conversational, vibe-based discovery.
