#!/bin/bash

# Paysheet API - Database Management Script
# This script provides database management utilities

echo "🗄️  Paysheet API - Database Management"
echo "====================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker Desktop first."
    exit 1
fi

# Check if MySQL container is running
if ! docker-compose ps mysql | grep -q "Up"; then
    echo "❌ MySQL container is not running. Start it first with:"
    echo "   ./dev.sh or ./start.sh"
    exit 1
fi

echo "Select an option:"
echo "1. Run database migrations"
echo "2. Reset database (WARNING: This will delete all data)"
echo "3. Generate Prisma client"
echo "4. Open database shell"
echo "5. Create database backup"
echo "6. View database logs"
echo "7. Seed database with sample data"
echo ""
read -p "Enter your choice (1-7): " choice

case $choice in
    1)
        echo "🔄 Running database migrations..."
        docker-compose exec paysheet-api npm run prisma:migrate
        ;;
    2)
        echo "⚠️  WARNING: This will delete all data in the database!"
        read -p "Are you sure? (yes/no): " confirm
        if [ "$confirm" = "yes" ]; then
            echo "🔄 Resetting database..."
            docker-compose exec paysheet-api npm run prisma:reset
        else
            echo "❌ Database reset cancelled."
        fi
        ;;
    3)
        echo "🔄 Generating Prisma client..."
        docker-compose exec paysheet-api npm run prisma:generate
        ;;
    4)
        echo "🐚 Opening database shell..."
        docker-compose exec mysql mysql -u paysheet_user -p paysheet_db
        ;;
    5)
        echo "💾 Creating database backup..."
        timestamp=$(date +"%Y%m%d_%H%M%S")
        docker-compose exec mysql mysqldump -u paysheet_user -p paysheet_db > "backup_${timestamp}.sql"
        echo "✅ Backup created: backup_${timestamp}.sql"
        ;;
    6)
        echo "📋 Viewing database logs..."
        docker-compose logs mysql
        ;;
    7)
        echo "🌱 Seeding database with sample data..."
        docker-compose exec paysheet-api npm run prisma:seed
        ;;
    *)
        echo "❌ Invalid choice. Please run the script again."
        exit 1
        ;;
esac

echo "✅ Operation completed!"
