# Paysheet API

A comprehensive backend service for multi-tenant business management built with NestJS, Prisma ORM, MySQL, and Docker.

## Features

- 🔐 **Multi-User Authentication** - SuperAdmin, Company Owner, and Customer login systems
- 👥 **User Management** - Three distinct user types with different access levels
- 🏢 **Company Management** - Multi-tenant architecture supporting multiple companies
- 🎯 **Customer Management** - Customers can access multiple company data
- � **API Documentation** - Complete Swagger/OpenAPI documentation
- 🐳 **Docker Support** - Containerized deployment
- 🗄️ **Database Management** - Prisma ORM with MySQL

## User Types & Access Control

### SuperAdmin
- **Authentication**: Email + Password
- **Access**: Full system access
- **Capabilities**: 
  - Create and manage Company Owner accounts
  - Manage companies
  - System administration

### Company Owner  
- **Authentication**: Login ID (alpha-numeric) + Password
- **Access**: Limited to their own company data
- **Capabilities**:
  - Create and manage Customer accounts
  - Link existing customers to their company
  - Manage company-specific data
  - Cannot access other companies' data

### Customer
- **Authentication**: Customer ID (alpha-numeric) + Password  
- **Access**: Can view data from multiple companies they're linked to
- **Capabilities**:
  - Access data from all linked companies
  - View company-specific information
  - Manage their shop/business details

## Tech Stack

- **Backend**: NestJS (Node.js)
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT with Passport
- **Documentation**: Swagger/OpenAPI
- **Containerization**: Docker & Docker Compose
- **Validation**: Class Validator
- **Testing**: Jest

## Quick Start

### Prerequisites

- Node.js 18+ 
- Docker & Docker Compose
- MySQL (if running locally without Docker)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd paysheet-api
   ```

2. **Install dependencies**
   ```bash
   npm install --legacy-peer-deps
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start with Docker (Recommended)**
   ```bash
   # Development with local database
   docker-compose -f docker-compose.dev.yml up -d
   
   # Run migrations and seed data
   npm run prisma:migrate
   npm run prisma:seed
   
   # Start development server
   npm run start:dev
   ```

### Production Deployment

```bash
# Build and start all services
docker-compose up -d

# The API will be available at http://localhost:3000
# Swagger docs at http://localhost:3000/api/docs
# PHPMyAdmin at http://localhost:8080
```

## API Documentation

Once the application is running, you can access the Swagger documentation at:
- **Local Development**: http://localhost:3000/api/docs
- **Production**: http://your-domain.com/api/docs

## Default Credentials

After running the seed command, you can use these default accounts:

- **SuperAdmin**: superadmin@paysheet.com / admin123
- **Company Owner 1**: techowner001 / admin123 (Tech Solutions Ltd)
- **Company Owner 2**: retailowner001 / admin123 (Retail Masters Inc)  
- **Customer 1**: CUST001 / admin123 (Quick Mart Store - linked to both companies)
- **Customer 2**: CUST002 / admin123 (Fashion Boutique - linked to Retail Masters)

## Database Schema

The application includes the following main entities:

- **SuperAdmin** - System administrators with full access
- **Company** - Company details with bank information
- **CompanyOwner** - Company owners who manage their company
- **Customer** - Customers who can access multiple company data
- **CustomerCompany** - Junction table linking customers to companies

## API Endpoints

### Authentication
- `POST /api/auth/superadmin/login` - SuperAdmin login (email + password)
- `POST /api/auth/companyowner/login` - Company Owner login (loginId + password)
- `POST /api/auth/customer/login` - Customer login (customerId + password)
- `GET /api/auth/profile` - Get current user profile

### SuperAdmin Management
- `GET /api/super-admin` - List all super admins
- `POST /api/super-admin` - Create new super admin
- `GET /api/super-admin/:id` - Get super admin details
- `PATCH /api/super-admin/:id` - Update super admin
- `DELETE /api/super-admin/:id` - Deactivate super admin

### Company Management
- Company CRUD operations
- Bank details management
- Company information

### Company Owner Management
- Company owner account management (SuperAdmin only)
- Company-specific access control

### Customer Management
- Customer account creation (Company Owner only)
- Multi-company customer linking
- Customer business details

## Development

### Database Commands

```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations
npm run prisma:migrate

# Reset database
npm run prisma:reset

# Open Prisma Studio
npm run prisma:studio

# Seed database
npm run prisma:seed
```

### Available Scripts

```bash
# Development
npm run start:dev        # Start development server with hot reload
npm run start:debug      # Start with debug mode

# Building
npm run build           # Build for production
npm run start:prod      # Start production build

# Testing
npm run test           # Run unit tests
npm run test:watch     # Run tests in watch mode
npm run test:cov       # Run tests with coverage
npm run test:e2e       # Run end-to-end tests

# Code Quality
npm run lint           # Run ESLint
npm run format         # Format code with Prettier
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | MySQL connection string | `mysql://root:password@localhost:3306/paysheet_db` |
| `JWT_SECRET` | JWT signing secret | `your-super-secret-jwt-key` |
| `JWT_EXPIRES_IN` | JWT expiration time | `7d` |
| `PORT` | Application port | `3000` |
| `NODE_ENV` | Environment | `development` |

## Project Structure

```
src/
├── auth/                 # Authentication module
│   ├── decorators/      # Custom decorators
│   ├── dto/             # Data transfer objects
│   ├── guards/          # Auth guards
│   ├── strategies/      # Passport strategies
│   └── auth.service.ts  # Auth business logic
├── super-admin/         # SuperAdmin management
├── company/             # Company management  
├── company-owner/       # Company Owner management
├── customer/            # Customer management
├── prisma/              # Database service
├── app.module.ts        # Main application module
└── main.ts              # Application entry point

prisma/
├── schema.prisma        # Database schema
└── seed.ts              # Database seeding
```

## Access Control Summary

| Feature | SuperAdmin | Company Owner | Customer |
|---------|------------|---------------|----------|
| Create Company Owner | ✅ | ❌ | ❌ |
| Manage Companies | ✅ | Own only | ❌ |
| Create Customers | ❌ | ✅ | ❌ |
| Link Customers | ❌ | ✅ | ❌ |
| View Company Data | ✅ | Own only | Linked only |
| System Admin | ✅ | ❌ | ❌ |

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
