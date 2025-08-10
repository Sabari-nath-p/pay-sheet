# Paysheet API Setup Instructions

## Prerequisites
- Node.js 18+
- Docker & Docker Compose
- At least 2GB free disk space

## Quick Setup

### 1. Clean up disk space (if needed)
```bash
# Clear npm cache
npm cache clean --force

# Clear Docker unused images/containers
docker system prune -f
```

### 2. Install dependencies
```bash
npm install --legacy-peer-deps
```

### 3. Start development environment
```bash
# Start MySQL database only
docker-compose -f docker-compose.dev.yml up -d mysql

# Wait for MySQL to be ready (about 30 seconds)
# Then run migrations
npx prisma migrate dev --name init

# Generate Prisma client
npx prisma generate

# Seed database with sample data
npm run prisma:seed

# Start development server
npm run start:dev
```

### 4. Access the application
- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api/docs
- **Database Admin**: http://localhost:8080 (PHPMyAdmin)

## Default Login Credentials
- **Admin**: admin@paysheet.com / admin123
- **HR**: hr@paysheet.com / admin123
- **Employee**: john.doe@paysheet.com / admin123

## Production Deployment
```bash
# Build and start all services
docker-compose up -d

# Run migrations in production
docker-compose exec paysheet-api npx prisma migrate deploy
```

## Troubleshooting

### Disk Space Issues
If you encounter ENOSPC errors:
1. Clear npm cache: `npm cache clean --force`
2. Clear Docker: `docker system prune -f`
3. Free up at least 2GB disk space

### Database Connection Issues
1. Ensure MySQL container is running: `docker ps`
2. Check logs: `docker-compose logs mysql`
3. Verify connection string in `.env`

### Port Conflicts
If ports 3000, 3306, or 8080 are busy:
1. Stop conflicting services
2. Or modify ports in `docker-compose.dev.yml`

## Project Structure Overview

```
paysheet-api/
├── src/
│   ├── auth/           # Authentication & authorization
│   ├── users/          # User management
│   ├── employees/      # Employee management (to be implemented)
│   ├── payroll/        # Payroll processing (to be implemented)
│   ├── time-entry/     # Time tracking (to be implemented)
│   ├── leave/          # Leave management (to be implemented)
│   ├── benefits/       # Benefits management (to be implemented)
│   └── prisma/         # Database service
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── seed.ts         # Sample data
└── docker-compose*.yml # Docker configurations
```

## Next Steps

1. **Implement remaining modules**: Employees, Payroll, Time Entry, Leave, Benefits
2. **Add comprehensive tests**: Unit and integration tests
3. **Enhance security**: Rate limiting, input validation, audit logs
4. **Add monitoring**: Health checks, logging, metrics
5. **Deploy to cloud**: AWS, GCP, or Azure

## Development Commands

```bash
# Database
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run migrations
npm run prisma:studio      # Open database browser
npm run prisma:seed        # Seed sample data

# Development
npm run start:dev          # Start with hot reload
npm run start:debug        # Start with debugger

# Testing
npm run test              # Run unit tests
npm run test:e2e          # Run integration tests

# Building
npm run build             # Build for production
npm run start:prod        # Start production build
```
