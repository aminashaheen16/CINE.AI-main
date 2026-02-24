#!/bin/bash

# ========================================
# CINE.AI - Startup Script
# ========================================
# This script starts both backend and frontend servers

echo "🎬 Starting CINE.AI..."
echo ""

# 1. Start Backend
echo "📡 Starting Backend Server..."
cd backend
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload &
BACKEND_PID=$!
echo "✅ Backend started at http://localhost:8000 (PID: $BACKEND_PID)"
cd ..

# Wait a bit for backend to start
sleep 3

# 2. Start Frontend
echo ""
echo "🌐 Starting Frontend Server..."
cd frontend
npm start &
FRONTEND_PID=$!
echo "✅ Frontend started at http://localhost:3000 (PID: $FRONTEND_PID)"
cd ..

echo ""
echo "========================================="
echo "✅ CINE.AI is now running!"
echo "========================================="
echo "Frontend: http://localhost:3000"
echo "Backend:  http://localhost:8000"
echo "API Docs: http://localhost:8000/docs"
echo ""
echo "Press Ctrl+C to stop all servers"
echo "========================================="

# Wait for user to press Ctrl+C
wait
