#!/bin/bash

# Paysheet API - Development Script
# This script starts only the database for local development

echo "🛠️  Starting Development Environment..."
echo "====================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    exit 1
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p logs
mkdir -p mysql/init

# Start only MySQL and PHPMyAdmin
echo "🐳 Starting development services (MySQL + PHPMyAdmin)..."
docker-compose up -d mysql phpmyadmin

# Wait for MySQL to be ready
echo "🗄️  Waiting for MySQL to be ready..."
until docker-compose exec mysql mysqladmin ping -h"localhost" --silent; do
    echo "   Waiting for MySQL connection..."
    sleep 2
done

echo "✅ MySQL is ready!"

echo ""
echo "🎉 Development Environment Started!"
echo "================================="
echo "🗄️  Database: localhost:3306"
echo "   Database: paysheet_db"
echo "   Username: paysheet_user"
echo "   Password: password"
echo "🌐 PHPMyAdmin: http://localhost:8080"
echo ""
echo "🚀 To start the API locally:"
echo "   npm run start:dev"
echo ""
echo "🔧 To run database migrations:"
echo "   npm run prisma:migrate"
echo ""
echo "📋 To stop development services:"
echo "   docker-compose stop mysql phpmyadmin"
echo ""
