#!/bin/bash

# Paysheet API - Docker Stop Script
# This script stops the entire application stack

echo "🛑 Stopping Paysheet API Docker Stack..."
echo "======================================="

# Stop all services
echo "🐳 Stopping Docker services..."
docker-compose down

echo "✅ All services stopped successfully!"
echo ""
echo "📋 Other useful commands:"
echo "   Remove all containers and volumes: docker-compose down -v"
echo "   Remove containers, volumes, and images: docker-compose down -v --rmi all"
echo "   View remaining containers: docker ps -a"
echo ""
