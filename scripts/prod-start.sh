#!/bin/bash

echo "🏭 Starting Paysheet API Production Environment"

# Build the application
echo "🔨 Building application..."
docker-compose build

# Start all services
echo "🚀 Starting all services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 15

# Run migrations in production container
echo "🗄️ Running database migrations..."
docker-compose exec paysheet-api npx prisma migrate deploy

# Seed database (optional in production)
echo "🌱 Seeding database..."
docker-compose exec paysheet-api npm run prisma:seed

echo "✅ Production environment is ready!"
echo "🌐 API: http://localhost:3000"
echo "📚 Swagger: http://localhost:3000/api/docs"
echo "🗄️ PHPMyAdmin: http://localhost:8080"
