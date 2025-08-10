#!/bin/bash

# Paysheet API - Comprehensive Management Script
# This script provides all Docker and database management functionality

# Colors for better output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Function to print colored output
print_color() {
    printf "${1}${2}${NC}\n"
}

# Function to check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_color $RED "❌ Docker is not running. Please start Docker Desktop first."
        exit 1
    fi
}

# Function to create necessary directories
create_directories() {
    print_color $BLUE "📁 Creating necessary directories..."
    mkdir -p logs
    mkdir -p mysql/init
    mkdir -p uploads
}

# Function to wait for healthy container
wait_for_healthy_container() {
    local service_name=$1
    local max_wait=120  # 2 minutes
    local count=0
    
    print_color $BLUE "⏳ Waiting for $service_name to be healthy..."
    
    while [ $count -lt $max_wait ]; do
        # Check if container is running and healthy
        local container_status=$(docker-compose ps $service_name 2>/dev/null | grep "Up" | grep -o "healthy\|unhealthy\|starting" || echo "none")
        
        if [[ "$container_status" == *"healthy"* ]]; then
            print_color $GREEN "✅ $service_name is healthy!"
            return 0
        elif [[ "$container_status" == *"unhealthy"* ]]; then
            print_color $RED "❌ $service_name is unhealthy. Check logs: docker-compose logs $service_name"
            return 1
        fi
        
        # Show progress every 10 seconds
        if [ $((count % 10)) -eq 0 ]; then
            print_color $YELLOW "   Waiting for $service_name health check... (${count}s/${max_wait}s)"
            if [ $count -gt 0 ]; then
                print_color $CYAN "   Current status: $container_status"
            fi
        fi
        
        sleep 1
        count=$((count+1))
    done
    
    print_color $RED "❌ $service_name failed to become healthy after ${max_wait} seconds"
    print_color $YELLOW "💡 Try checking logs: docker-compose logs $service_name"
    return 1
}

# Function to start full stack
start_full_stack() {
    print_color $GREEN "🚀 Starting Paysheet API Docker Stack..."
    print_color $CYAN "=================================="
    
    check_docker
    create_directories
    
    # Start the services
    print_color $BLUE "🐳 Starting Docker services..."
    docker-compose up -d
    
    # Wait for MySQL to be healthy
    if ! wait_for_healthy_container "mysql"; then
        print_color $RED "❌ Failed to start MySQL. Aborting."
        return 1
    fi
    
    # Check if services are running
    print_color $BLUE "🔍 Checking service status..."
    docker-compose ps
    
    # Check if API is responding
    print_color $BLUE "🌐 Checking API health..."
    sleep 10
    
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        print_color $GREEN "✅ API is running successfully!"
    else
        print_color $YELLOW "⚠️  API might still be starting up. You can check logs with option 7."
    fi
    
    print_color $GREEN "\n🎉 Paysheet API Stack Started Successfully!"
    print_color $CYAN "=================================="
    print_color $BLUE "📱 API URL: http://localhost:3000"
    print_color $BLUE "📚 Swagger Documentation: http://localhost:3000/api"
    print_color $BLUE "🗄️  PHPMyAdmin: http://localhost:8080"
    print_color $BLUE "   Username: paysheet_user"
    print_color $BLUE "   Password: paysheet_dev_password"
}

# Function to start production stack
start_production_stack() {
    print_color $GREEN "🏭 Starting Production Stack..."
    print_color $CYAN "============================="
    
    check_docker
    create_directories
    
    # Check if production env exists
    if [ ! -f ".env.production" ]; then
        print_color $RED "❌ .env.production file not found. Please create it first."
        return 1
    fi
    
    # Start production services
    print_color $BLUE "🐳 Starting production services..."
    docker-compose -f docker-compose.prod.yml up -d
    
    print_color $GREEN "✅ Production stack started!"
    print_color $YELLOW "⚠️  Make sure to configure SSL certificates and environment variables properly."
}

# Function to start test environment
start_test_environment() {
    print_color $GREEN "🧪 Starting Test Environment..."
    print_color $CYAN "============================"
    
    check_docker
    
    # Start test services
    print_color $BLUE "🐳 Starting test services..."
    docker-compose -f docker-compose.test.yml up -d
    
    print_color $GREEN "✅ Test environment started!"
    print_color $BLUE "🌐 Test API: http://localhost:3001"
}

# Function to build images
build_images() {
    print_color $PURPLE "🏗️  Build Options:"
    print_color $CYAN "=================="
    echo "1. Build development image"
    echo "2. Build production image"
    echo "3. Build test image"
    echo "4. Build all images"
    echo ""
    read -p "Enter your choice (1-4): " build_choice
    
    case $build_choice in
        1)
            print_color $BLUE "🏗️  Building development image..."
            docker-compose build --target development
            ;;
        2)
            print_color $BLUE "🏗️  Building production image..."
            docker-compose -f docker-compose.prod.yml build --target production
            ;;
        3)
            print_color $BLUE "🏗️  Building test image..."
            docker-compose -f docker-compose.test.yml build --target test
            ;;
        4)
            print_color $BLUE "🏗️  Building all images..."
            docker-compose build
            docker-compose -f docker-compose.prod.yml build
            docker-compose -f docker-compose.test.yml build
            ;;
        *)
            print_color $RED "❌ Invalid choice."
            return 1
            ;;
    esac
    
    print_color $GREEN "✅ Build completed!"
}
start_dev_environment() {
    print_color $GREEN "🛠️  Starting Development Environment..."
    print_color $CYAN "====================================="
    
    check_docker
    create_directories
    
    # Start only MySQL and PHPMyAdmin
    print_color $BLUE "🐳 Starting development services (MySQL + PHPMyAdmin)..."
    docker-compose up -d mysql phpmyadmin
    
    # Wait for MySQL to be healthy
    if ! wait_for_healthy_container "mysql"; then
        print_color $RED "❌ Failed to start MySQL. Aborting."
        return 1
    fi
    
    print_color $GREEN "\n🎉 Development Environment Started!"
    print_color $CYAN "================================="
    print_color $BLUE "🗄️  Database: localhost:3306"
    print_color $BLUE "   Database: paysheet_dev_db"
    print_color $BLUE "   Username: paysheet_user"
    print_color $BLUE "   Password: paysheet_dev_password"
    print_color $BLUE "🌐 PHPMyAdmin: http://localhost:8080"
    print_color $YELLOW "\n🚀 To start the API locally: npm run start:dev"
}

# Function to stop services
stop_services() {
    print_color $RED "🛑 Stopping Paysheet API Docker Stack..."
    print_color $CYAN "======================================="
    
    # Stop all services
    print_color $BLUE "🐳 Stopping Docker services..."
    docker-compose down
    
    print_color $GREEN "✅ All services stopped successfully!"
}

# Function to manage database
manage_database() {
    check_docker
    
    # Check if MySQL container is running
    if ! docker-compose ps mysql | grep -q "Up"; then
        print_color $RED "❌ MySQL container is not running. Start it first with option 1 or 2."
        return 1
    fi
    
    print_color $PURPLE "🗄️  Database Management Options:"
    print_color $CYAN "==============================="
    echo "1. Run database migrations"
    echo "2. Reset database (WARNING: This will delete all data)"
    echo "3. Generate Prisma client"
    echo "4. Open database shell"
    echo "5. Create database backup"
    echo "6. View database logs"
    echo "7. Seed database with sample data"
    echo ""
    read -p "Enter your choice (1-7): " db_choice
    
    case $db_choice in
        1)
            print_color $BLUE "🔄 Running database migrations..."
            docker-compose exec paysheet-api npm run prisma:migrate
            ;;
        2)
            print_color $RED "⚠️  WARNING: This will delete all data in the database!"
            read -p "Are you sure? (yes/no): " confirm
            if [ "$confirm" = "yes" ]; then
                print_color $BLUE "🔄 Resetting database..."
                docker-compose exec paysheet-api npm run prisma:reset
            else
                print_color $RED "❌ Database reset cancelled."
            fi
            ;;
        3)
            print_color $BLUE "🔄 Generating Prisma client..."
            docker-compose exec paysheet-api npm run prisma:generate
            ;;
        4)
            print_color $BLUE "🐚 Opening database shell..."
            docker-compose exec mysql mysql -u paysheet_user -ppaysheet_dev_password paysheet_dev_db
            ;;
        5)
            print_color $BLUE "💾 Creating database backup..."
            timestamp=$(date +"%Y%m%d_%H%M%S")
            docker-compose exec mysql mysqldump -u paysheet_user -ppaysheet_dev_password paysheet_dev_db > "backup_${timestamp}.sql"
            print_color $GREEN "✅ Backup created: backup_${timestamp}.sql"
            ;;
        6)
            print_color $BLUE "📋 Viewing database logs..."
            docker-compose logs mysql
            ;;
        7)
            print_color $BLUE "🌱 Seeding database with sample data..."
            docker-compose exec paysheet-api npm run prisma:seed
            ;;
        *)
            print_color $RED "❌ Invalid choice."
            return 1
            ;;
    esac
    
    print_color $GREEN "✅ Database operation completed!"
}

# Function to view logs
view_logs() {
    check_docker
    
    print_color $PURPLE "📋 Log Viewing Options:"
    print_color $CYAN "======================"
    echo "1. View all logs"
    echo "2. View API logs"
    echo "3. View MySQL logs"
    echo "4. View PHPMyAdmin logs"
    echo "5. Follow logs (real-time)"
    echo ""
    read -p "Enter your choice (1-5): " log_choice
    
    case $log_choice in
        1)
            print_color $BLUE "📋 Viewing all logs..."
            docker-compose logs
            ;;
        2)
            print_color $BLUE "📋 Viewing API logs..."
            docker-compose logs paysheet-api
            ;;
        3)
            print_color $BLUE "📋 Viewing MySQL logs..."
            docker-compose logs mysql
            ;;
        4)
            print_color $BLUE "📋 Viewing PHPMyAdmin logs..."
            docker-compose logs phpmyadmin
            ;;
        5)
            print_color $BLUE "📋 Following logs (Press Ctrl+C to stop)..."
            docker-compose logs -f
            ;;
        *)
            print_color $RED "❌ Invalid choice."
            return 1
            ;;
    esac
}

# Function to show status
show_status() {
    check_docker
    
    print_color $PURPLE "🔍 System Status:"
    print_color $CYAN "================"
    
    print_color $BLUE "🐳 Docker containers:"
    docker-compose ps
    
    print_color $BLUE "\n🌐 Service Health Checks:"
    
    # Check API
    if curl -f http://localhost:3000/health > /dev/null 2>&1; then
        print_color $GREEN "✅ API (http://localhost:3000) - Running"
    else
        print_color $RED "❌ API (http://localhost:3000) - Not responding"
    fi
    
    # Check PHPMyAdmin
    if curl -f http://localhost:8080 > /dev/null 2>&1; then
        print_color $GREEN "✅ PHPMyAdmin (http://localhost:8080) - Running"
    else
        print_color $RED "❌ PHPMyAdmin (http://localhost:8080) - Not responding"
    fi
    
    # Check MySQL
    if docker-compose exec mysql mysqladmin ping -h"localhost" -u"paysheet_user" -p"paysheet_dev_password" --silent 2>/dev/null; then
        print_color $GREEN "✅ MySQL Database - Running"
    else
        print_color $RED "❌ MySQL Database - Not responding"
    fi
}

# Function to clean up
cleanup() {
    print_color $RED "🧹 Cleanup Options:"
    print_color $CYAN "=================="
    echo "1. Stop and remove containers"
    echo "2. Stop, remove containers and volumes (WARNING: This will delete all data)"
    echo "3. Stop, remove containers, volumes, and images"
    echo "4. Remove unused Docker resources"
    echo ""
    read -p "Enter your choice (1-4): " cleanup_choice
    
    case $cleanup_choice in
        1)
            print_color $BLUE "🧹 Stopping and removing containers..."
            docker-compose down
            ;;
        2)
            print_color $RED "⚠️  WARNING: This will delete all database data!"
            read -p "Are you sure? (yes/no): " confirm
            if [ "$confirm" = "yes" ]; then
                print_color $BLUE "🧹 Removing containers and volumes..."
                docker-compose down -v
            else
                print_color $RED "❌ Cleanup cancelled."
            fi
            ;;
        3)
            print_color $RED "⚠️  WARNING: This will delete all data and images!"
            read -p "Are you sure? (yes/no): " confirm
            if [ "$confirm" = "yes" ]; then
                print_color $BLUE "🧹 Removing containers, volumes, and images..."
                docker-compose down -v --rmi all
            else
                print_color $RED "❌ Cleanup cancelled."
            fi
            ;;
        4)
            print_color $BLUE "🧹 Removing unused Docker resources..."
            docker system prune -f
            ;;
        *)
            print_color $RED "❌ Invalid choice."
            return 1
            ;;
    esac
    
    print_color $GREEN "✅ Cleanup completed!"
}

# Main menu function
show_menu() {
    clear
    print_color $PURPLE "🚀 Paysheet API Management Script"
    print_color $CYAN "================================="
    echo ""
    echo "1.  🚀 Start Full Stack (Development)"
    echo "2.  🏭 Start Production Stack"
    echo "3.  🧪 Start Test Environment"
    echo "4.  🛠️  Start Development Environment (Database only)"
    echo "5.  🛑 Stop All Services"
    echo "6.  🗄️  Database Management"
    echo "7.  📋 View Logs"
    echo "8.  🔍 Show Status"
    echo "9.  🧹 Cleanup"
    echo "10. 🔄 Restart Services"
    echo "11. 🏗️  Build Images"
    echo "12. 🐛 Debug & Troubleshoot"
    echo "13. ❓ Help & Useful Commands"
    echo "14. 🚪 Exit"
    echo ""
    read -p "Enter your choice (1-14): " choice
}

# Function to restart services
restart_services() {
    print_color $BLUE "🔄 Restarting services..."
    docker-compose restart
    print_color $GREEN "✅ Services restarted!"
}

# Function to debug and troubleshoot
debug_troubleshoot() {
    print_color $PURPLE "🐛 Debug & Troubleshoot:"
    print_color $CYAN "======================"
    echo "1. Check Docker daemon status"
    echo "2. View all container statuses"
    echo "3. View MySQL initialization logs"
    echo "4. Test MySQL connection manually"
    echo "5. Check Docker volumes"
    echo "6. Check network connectivity"
    echo "7. Clean start (remove containers and restart)"
    echo ""
    read -p "Enter your choice (1-7): " debug_choice
    
    case $debug_choice in
        1)
            print_color $BLUE "🔍 Checking Docker daemon..."
            docker version
            docker info | head -20
            ;;
        2)
            print_color $BLUE "🔍 Container statuses..."
            docker-compose ps
            echo ""
            docker ps -a --filter "name=paysheet"
            ;;
        3)
            print_color $BLUE "🔍 MySQL initialization logs..."
            docker-compose logs mysql | tail -50
            ;;
        4)
            print_color $BLUE "🔍 Testing MySQL connection..."
            if docker-compose ps mysql | grep -q "Up"; then
                print_color $GREEN "Container is running, testing connection..."
                docker-compose exec mysql mysql -u paysheet_user -ppaysheet_dev_password -e "SELECT 'Connection successful!' as status;"
            else
                print_color $RED "MySQL container is not running"
            fi
            ;;
        5)
            print_color $BLUE "🔍 Checking Docker volumes..."
            docker volume ls | grep paysheet
            ;;
        6)
            print_color $BLUE "🔍 Checking network connectivity..."
            docker network ls | grep paysheet
            ;;
        7)
            print_color $BLUE "🧹 Clean start..."
            print_color $YELLOW "This will stop and remove all containers, then restart"
            read -p "Continue? (yes/no): " confirm
            if [ "$confirm" = "yes" ]; then
                docker-compose down
                docker-compose up -d
                print_color $GREEN "Clean restart initiated"
            fi
            ;;
        *)
            print_color $RED "❌ Invalid choice."
            ;;
    esac
}

# Function to show help
show_help() {
    print_color $PURPLE "❓ Help & Useful Commands:"
    print_color $CYAN "========================="
    echo ""
    print_color $BLUE "🌐 Application URLs:"
    echo "   • API: http://localhost:3000"
    echo "   • Swagger Docs: http://localhost:3000/api"
    echo "   • PHPMyAdmin: http://localhost:8080"
    echo ""
    print_color $BLUE "🗄️  Database Connection:"
    echo "   • Host: localhost:3306"
    echo "   • Database: paysheet_dev_db"
    echo "   • Username: paysheet_user"
    echo "   • Password: paysheet_dev_password"
    echo ""
    print_color $BLUE "📋 Useful Docker Commands:"
    echo "   • View running containers: docker ps"
    echo "   • Execute command in container: docker-compose exec [service] [command]"
    echo "   • View container logs: docker-compose logs [service]"
    echo "   • Rebuild container: docker-compose build [service]"
    echo ""
    print_color $BLUE "🔧 Development Commands:"
    echo "   • Start local dev: npm run start:dev"
    echo "   • Run migrations: npm run prisma:migrate"
    echo "   • Generate Prisma client: npm run prisma:generate"
    echo "   • Open Prisma Studio: npm run prisma:studio"
    echo ""
    read -p "Press Enter to continue..."
}

# Main script execution
main() {
    while true; do
        show_menu
        
        case $choice in
            1)
                start_full_stack
                read -p "Press Enter to continue..."
                ;;
            2)
                start_production_stack
                read -p "Press Enter to continue..."
                ;;
            3)
                start_test_environment
                read -p "Press Enter to continue..."
                ;;
            4)
                start_dev_environment
                read -p "Press Enter to continue..."
                ;;
            5)
                stop_services
                read -p "Press Enter to continue..."
                ;;
            6)
                manage_database
                read -p "Press Enter to continue..."
                ;;
            7)
                view_logs
                read -p "Press Enter to continue..."
                ;;
            8)
                show_status
                read -p "Press Enter to continue..."
                ;;
            9)
                cleanup
                read -p "Press Enter to continue..."
                ;;
            10)
                restart_services
                read -p "Press Enter to continue..."
                ;;
            11)
                build_images
                read -p "Press Enter to continue..."
                ;;
            12)
                debug_troubleshoot
                read -p "Press Enter to continue..."
                ;;
            13)
                show_help
                ;;
            14)
                print_color $GREEN "👋 Goodbye!"
                exit 0
                ;;
            *)
                print_color $RED "❌ Invalid choice. Please try again."
                read -p "Press Enter to continue..."
                ;;
        esac
    done
}

# Run the main function
main
