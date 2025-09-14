#!/bin/bash

echo "========================================"
echo "  Alumni Networking Platform"
echo "========================================"
echo

echo "Installing dependencies..."
npm run install:all

echo
echo "Starting the application..."
echo "Backend: http://localhost:5000"
echo "Frontend: http://localhost:5173"
echo

# Start backend in background
cd backend && npm run dev &
BACKEND_PID=$!

# Wait a moment for backend to start
sleep 3

# Start frontend in background
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo
echo "Both servers are starting..."
echo "Backend PID: $BACKEND_PID"
echo "Frontend PID: $FRONTEND_PID"
echo
echo "Press Ctrl+C to stop both servers"

# Wait for user to stop
wait
