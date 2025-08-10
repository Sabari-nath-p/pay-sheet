import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);

    // Enable CORS
    app.enableCors({
        origin: true,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
        credentials: true,
    });

    // Global validation pipe
    app.useGlobalPipes(
        new ValidationPipe({
            transform: true,
            whitelist: true,
            forbidNonWhitelisted: true,
        }),
    );

    // Swagger configuration
    const config = new DocumentBuilder()
        .setTitle(configService.get('API_TITLE') || 'Paysheet API')
        .setDescription(
            configService.get('API_DESCRIPTION') ||
            `A comprehensive backend service for payroll and customer management.
            
            ## Customer Analytics API
            
            ### Overview
            The Customer Analytics API provides company owners with detailed insights into their customers' billing data. This endpoint returns a paginated list of customers with comprehensive analytics including bill totals, payment history, and outstanding balances.
            
            ### Endpoint
            \`GET /company-owners/customers/analytics\`
            
            ### Authentication
            - Requires valid JWT token in Authorization header
            - Only accessible by users with 'companyowner' role
            - Company owners can only view customers linked to their company
            
            ### Query Parameters
            - \`customerId\` (optional): Filter by customer ID (partial match)
            - \`page\` (optional): Page number (default: 1)
            - \`limit\` (optional): Items per page (default: 10, max: 100)
            
            ### Response Data
            Each customer record includes:
            - Basic customer information (ID, shop name, contact details)
            - Bill analytics (total bills, total amount, paid amount, pending amount)
            - Account status and creation date
            
            ### Example Usage
            \`\`\`
            GET /company-owners/customers/analytics?customerId=CUST&page=1&limit=10
            Authorization: Bearer <jwt-token>
            \`\`\`
            `,
        )
        .setVersion(configService.get('API_VERSION') || '1.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT',
                name: 'JWT',
                description: 'Enter JWT token',
                in: 'header',
            },
            'JWT-auth',
        )
        .addTag('Company Owners', 'Company owner management and customer analytics')
        .addTag('Authentication', 'User authentication and authorization')
        .addTag('Customers', 'Customer management operations')
        .addTag('Analytics', 'Business analytics and reporting')
        .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            tagsSorter: 'alpha',
            operationsSorter: 'alpha',
        },
    });

    // Global prefix
    app.setGlobalPrefix('');

    const port = configService.get('PORT') || 3000;
    await app.listen(port);

    console.log(`🚀 Application is running on: http://localhost:${port}`);
    console.log(`📚 Swagger documentation: http://localhost:${port}/api/docs`);
}

bootstrap();
