# Paysheet API Management

## Quick Start

To manage your Paysheet API application, simply run:

```bash
./manage.sh
```

This will open an interactive menu with all available options.

## Features

The management script provides:

### 🚀 **Start Options**
- **Full Stack**: Start API + Database + PHPMyAdmin
- **Development**: Start Database + PHPMyAdmin only (for local API development)

### 🗄️ **Database Management**
- Run migrations
- Reset database
- Generate Prisma client
- Database shell access
- Create backups
- View database logs
- Seed sample data

### 📋 **Monitoring**
- View service logs
- Check service status
- Real-time log following

### 🧹 **Maintenance**
- Stop services
- Restart services
- Cleanup containers/volumes/images
- Remove unused Docker resources

## Application URLs

When running:
- **API**: http://localhost:3000
- **Swagger Documentation**: http://localhost:3000/api
- **PHPMyAdmin**: http://localhost:8080

## Database Connection

- **Host**: localhost:3306
- **Database**: paysheet_db
- **Username**: paysheet_user
- **Password**: password

## Prerequisites

- Docker Desktop installed and running
- Docker Compose available

## First Time Setup

1. Make sure Docker Desktop is running
2. Run `./manage.sh`
3. Choose option 1 (Start Full Stack)
4. Wait for all services to start
5. Access the API at http://localhost:3000

## Development Workflow

For local development:
1. Run `./manage.sh`
2. Choose option 2 (Start Development Environment)
3. Run `npm run start:dev` in another terminal
4. Your API will run locally while using the Docker database

## Troubleshooting

If you encounter issues:
1. Check service status with option 6
2. View logs with option 5
3. Try restarting services with option 8
4. For persistent issues, use cleanup option 7

## Support

The script includes colored output and helpful error messages to guide you through any issues.
