# Environment Configuration Guide

## Overview

Paysheet API supports multiple environments with proper configuration management:

- **Development** - Local development with hot reload
- **Production** - Optimized for production deployment
- **Test** - Isolated testing environment

## Environment Files

### `.env` (Local Development)
Your main environment file for local development. Copy from `.env.development` and customize.

### `.env.development`
Template for development environment with all available options documented.

### `.env.production`
Template for production environment with security-focused settings.

### `.env.test`
Configuration for testing environment with faster settings.

## Required Environment Variables

### Database
```bash
DATABASE_URL="mysql://user:password@host:port/database"
```

### JWT Authentication
```bash
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
```

### Application
```bash
PORT=3000
NODE_ENV="development|production|test"
```

## Docker Environments

### Development Stack
```bash
./manage.sh
# Choose option 1: Start Full Stack (Development)
```

**Services:**
- API (development mode with hot reload)
- MySQL Database
- PHPMyAdmin
- Volume mounting for live code changes

**URLs:**
- API: http://localhost:3000
- Swagger: http://localhost:3000/api
- PHPMyAdmin: http://localhost:8080

### Production Stack
```bash
./manage.sh
# Choose option 2: Start Production Stack
```

**Services:**
- API (production build)
- MySQL Database (optimized settings)
- Redis (caching)
- Nginx (reverse proxy)

**Features:**
- SSL/TLS termination
- Rate limiting
- Security headers
- Gzip compression
- Health checks
- Resource limits

### Test Environment
```bash
./manage.sh
# Choose option 3: Start Test Environment
```

**Services:**
- API (test mode)
- MySQL Database (in-memory)
- Isolated network

**Features:**
- Separate test database
- Faster settings for testing
- Auto cleanup

## Security Considerations

### Development
- Use weak passwords for convenience
- Enable CORS
- Detailed logging
- Lower bcrypt rounds

### Production
- **CHANGE ALL DEFAULT PASSWORDS**
- Disable Swagger documentation
- Enable security headers
- Higher bcrypt rounds
- Strict rate limiting
- SSL/TLS required

### Environment Variables Security

**Never commit these to version control:**
- `.env.production`
- Any file with real passwords/secrets

**Safe to commit:**
- `.env.development` (template with dummy values)
- `.env.test` (test values only)
- `.env.example` (documentation)

## Database Configuration

### Development
- Database: `paysheet_dev_db`
- User: `paysheet_user`
- Password: `paysheet_dev_password`

### Production
- Database: `paysheet_production_db`
- User: `paysheet_user`
- Password: **CHANGE THIS IN PRODUCTION**

### Test
- Database: `paysheet_test_db`
- User: `paysheet_user`
- Password: `paysheet_test_password`

## Quick Setup

### First Time Development Setup
1. Copy environment file:
   ```bash
   cp .env.development .env
   ```

2. Start development stack:
   ```bash
   ./manage.sh
   # Choose option 1
   ```

3. Run migrations:
   ```bash
   ./manage.sh
   # Choose option 6 (Database Management)
   # Choose option 1 (Run migrations)
   ```

### Production Deployment
1. Create production environment:
   ```bash
   cp .env.production .env.production.local
   # Edit .env.production.local with real values
   ```

2. Configure SSL certificates in `docker/nginx/ssl/`

3. Start production stack:
   ```bash
   ./manage.sh
   # Choose option 2
   ```

## Troubleshooting

### Common Issues

**Database Connection Errors:**
- Check if MySQL container is running
- Verify environment variables
- Check network connectivity

**Permission Errors:**
- Ensure Docker has proper permissions
- Check file ownership in volumes

**Port Conflicts:**
- Change ports in docker-compose files
- Check if ports are already in use

### Debugging Commands

```bash
# Check container status
./manage.sh # Option 8 (Show Status)

# View logs
./manage.sh # Option 7 (View Logs)

# Database shell
./manage.sh # Option 6 (Database Management) -> Option 4

# Rebuild containers
./manage.sh # Option 11 (Build Images)
```

## Performance Tuning

### Development
- Optimized for fast rebuilds
- Hot reload enabled
- Debug logging

### Production
- Multi-stage Docker builds
- Optimized MySQL settings
- Redis caching
- Nginx compression
- Resource limits

## Monitoring

### Health Checks
All containers include health checks:
- API: `GET /health`
- MySQL: `mysqladmin ping`
- Redis: `redis-cli ping`

### Logging
- Application logs: `./logs/`
- Database logs: MySQL container logs
- Nginx logs: `./logs/nginx/`

## Backup and Recovery

### Database Backups
```bash
./manage.sh
# Choose option 6 (Database Management)
# Choose option 5 (Create database backup)
```

### Volume Backups
Production data is stored in Docker volumes:
- `mysql_prod_data`
- `redis_data`

Use Docker volume backup strategies for production.
