# CineAI 🎬 - Next-Gen Film Recommendation System

CineAI is a cutting-edge movie recommendation platform that leverages Artificial Intelligence to provide personalized film suggestions. Built with a modern tech stack, it combines a robust recommendation engine with a sleek, responsive user interface.

## 🚀 Features

### 🔍 Smart Search & Filtering
- **Intelligent Search**: Find movies by title instantly.
- **Advanced Filters**: Filter by Genre, Release Year, and Rating.
- **Dynamic Grid**: Responsive layout that adapts to any screen size.

### 🧠 AI-Powered Recommendations
- **CineAI Chatbot**: A dedicated AI assistant (powered by Groq) to answer complex queries like "I want a sad romantic movie from the 90s".
- **AI Insights**: Auto-generated detailed analysis and taglines for every movie.
- **Smart suggestions**: Logic-based recommendations.

### 👤 User System
- **Secure Authentication**: JWT-based Signup & Login.
- **Favorites Collection**: Save movies to your personal watchlist.
- **Persistent Sessions**: Stay logged in across page refreshes.

### 🎨 Premium UI/UX
- **Glassmorphism Design**: Modern, dark-themed aesthetic.
- **Micro-animations**: Smooth transitions powered by Framer Motion.
- **Responsive**: Fully optimized for Mobile, Tablet, and Desktop.

## 🛠️ Tech Stack

### Backend
- **Framework**: FastAPI (Python) - High performance, async.
- **Data Processing**: Pandas - InMemory high-speed data handling.
- **Database**: **Supabase (PostgreSQL)** & SQLAlchemy - Cloud-based persistent storage.
- **AI**: **Groq API (Llama 3.3 70B)** - Ultra-fast latest LLM responses.
- **Auth**: Python-Jose & Bcrypt - Secure industry-standard authentication.


### Frontend
- **Framework**: React.js (CRA).
- **Styling**: TailwindCSS - Utility-first modern styling.
- **Animations**: Framer Motion.
- **State Management**: React Context API.
- **Routing**: React Router DOM.

---

## 🚀 One-Click Deployment

| Service | Action |
| :--- | :--- |
| **Backend (Render)** | [![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/amshaheen16/CINE.AI) |
| **Frontend (Vercel)** | [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/amshaheen16/CINE.AI&root-directory=frontend) |

---

## 🏃‍♂️ How to Run

### Prerequisites
- Python 3.9+
- Node.js 16+
- Groq API Key (for AI features)

### 1. Setup Backend
```bash
cd backend
# Create virtual environment (optional but recommended)
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure AI Key
# Edit .env file and add your GROQ_API_KEY

# Run Server
python app/main.py
# Server runs at http://localhost:8000
```

### 2. Setup Frontend
```bash
cd frontend
# Install dependencies
npm install

# Run Development Server
npm start
# App runs at http://localhost:3000
```

### 3. Docker Deployment (Recommended)
The easiest way to run the entire stack is using Docker Compose.

```bash
# Build and start all services
docker-compose up --build

# Backend will be at http://localhost:8000
# Frontend will be at http://localhost:3000
```

## 📽️ Demo Video
Check out the full walkthrough of CineAI:

https://github.com/amshaheen16/CINE.AI/raw/main/demo/demo_video.mp4

*Click the link above to play the video. GitHub will typically show a video player for MP4 files.*

## 📂 Project Structure
```
CINE.AI/
├── demo/               # Project demonstration video
├── backend/            # FastAPI Application
│   ├── app/            # Source code (Routers, Services, Database)
│   ├── cineai.db       # SQLite Database (Local)
│   └── Dockerfile
├── frontend/           # React Application
│   ├── src/            # Components, Pages, Context
│   ├── public/         # Static assets
│   ├── nginx.conf      # Production server config
│   └── Dockerfile
├── movies_clean_final.csv  # Main Movie Dataset (Root)
├── docker-compose.yml  # Orchestration
├── start.sh            # One-click startup script (Local)
└── README.md
```

## 📄 License
This project is for educational purposes.
