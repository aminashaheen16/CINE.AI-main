# Technical Report: CineAI Architecture & Implementation

## 1. Executive Summary
CineAI is a full-stack web application designed to solve the problem of "Choice Paralysis" in movie selection. By combining traditional metadata filtering with Generative AI, CineAI offers a unique, hybrid recommendation approach.

## 2. System Architecture

### 2.1 Backend Architecture (FastAPI)
The backend follows a **Service-Oriented Architecture (SOA)** principles within a modular monolith.
- **Data Layer**: Uses a Hybrid approach. 
  - *Static Data (Movies)*: Loaded into memory using Pandas for O(1) read access speeds, essential for search performance on large datasets.
  - *Dynamic Data (Users)*: Stored in **Supabase (PostgreSQL)** via SQLAlchemy for relational integrity and cloud-based persistent storage.
- **Service Layer**:
  - `MovieLoader`: Singleton pattern implementation to ensure data is loaded once and shared.
  - `AIService`: Encapsulates interactions with the **Groq API**, utilizing the latest **Llama 3.3 70B** model for high-quality, ultra-fast responses.
- **API Layer**: RESTful endpoints separated by domain (`movies`, `auth`, `users`, `chat`, `recommendations`).
  - *Rate Limiting*: Custom middleware implemented to prevent API abuse, limiting requests per IP address.

### 2.2 Frontend Architecture (React)
The frontend utilizes a **Component-Based Architecture**.
- **State Management**: Uses `Context API` (`AuthContext`) for global user state, avoiding Prop Drilling.
- **Routing**: Client-side routing with `react-router-dom` ensures a Single Page Application (SPA) feel.
- **Styling**: `TailwindCSS` is used for a constraint-based design system, ensuring consistency in spacing, colors, and typography.

### 2.3 Deployment & Infrastructure
- **Dockerization**: Full containerization for both Frontend (React) and Backend (FastAPI) using a multi-stage production build for the frontend.
- **Orchestration**: `docker-compose` configured for seamless local and production orchestration.

## 3. Key Technical Challenges & Solutions

### Challenge 1: Dataset Performance
**Problem**: Searching a large CSV file on every request is slow.
**Solution**: Implemented a `MovieLoader` class that loads the CSV into a Pandas DataFrame in memory upon application startup. This reduces search time from ~200ms to <10ms.

### Challenge 2: AI Latency
**Problem**: Traditional LLMs are slow, causing UI lag.
**Solution**: Selected **Groq API** with the **Llama 3.3 70B** model, known for extremely high inference speeds, and implemented optimistic UI updates in the chat widget.


### Challenge 3: Authentication State Persistence
**Problem**: Users losing logged-in state on refresh.
**Solution**: Implemented JWT (JSON Web Tokens) stored in `localStorage` with a Context initialization effect that verifies the token validity on app launch.

### Challenge 4: Media Enrichment
**Problem**: Static datasets lack trailers and rich media.
**Solution**: Integrated TMDB API dynamically to fetch YouTube trailer keys and high-resolution posters with a hybrid SQL-LRU caching strategy.

## 4. Database Schema
**Users Table**
- `id`: PK, Integer
- `email`: String, Unique
- `hashed_password`: String
- `full_name`: String

**Favorites Table**
- `id`: PK, Integer
- `user_id`: FK -> Users.id
- `movie_title`: String (Links to CSV Title)

## 5. Future Improvements
- **Semantic Search**: Implementation of Vector Embeddings (e.g., Pinecone/ChromaDB) for "vibe-based" movie discovery.
- **Microservices**: Decoupling the AI service into a separate worker if load increases.
- **Advanced Caching**: Integration of Redis for distributed caching.
