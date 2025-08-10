import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CustomerAnalyticsFilterDto {
    @ApiPropertyOptional({
        description: 'Filter by specific customer ID (not UUID, the custom customer ID). Performs partial case-insensitive search.',
        example: 'CUST001',
        type: String
    })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiPropertyOptional({
        description: 'Page number for pagination. Must be greater than 0.',
        minimum: 1,
        default: 1,
        example: 1,
        type: Number
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page?: number = 1;

    @ApiPropertyOptional({
        description: 'Number of items per page. Must be between 1 and 100.',
        minimum: 1,
        maximum: 100,
        default: 10,
        example: 10,
        type: Number
    })
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit?: number = 10;
}

export class CustomerAnalyticsItemDto {
    @ApiProperty({
        description: 'Unique customer UUID identifier from database',
        example: 'cm1234567890abcdef',
        type: String
    })
    id: string;

    @ApiProperty({
        description: 'Custom customer ID used for login and identification by company owner',
        example: 'CUST001',
        type: String
    })
    customerId: string;

    @ApiProperty({
        description: 'Name of the customer\'s shop or business',
        example: 'ABC Electronics Store',
        type: String
    })
    shopName: string;

    @ApiProperty({
        description: 'Customer\'s contact phone number',
        example: '+1234567890',
        type: String
    })
    phoneNumber: string;

    @ApiProperty({
        description: 'Customer\'s VAT registration number (optional)',
        example: 'VAT123456',
        type: String,
        nullable: true
    })
    vat: string | null;

    @ApiProperty({
        description: 'Additional description or notes about the customer (optional)',
        example: 'Electronics retailer in downtown area, regular customer since 2023',
        type: String,
        nullable: true
    })
    description: string | null;

    @ApiProperty({
        description: 'Whether the customer account is currently active',
        example: true,
        type: Boolean
    })
    isActive: boolean;

    @ApiProperty({
        description: 'Total number of bills created for this customer by the company',
        example: 15,
        type: Number
    })
    totalBills: number;

    @ApiProperty({
        description: 'Total amount of all bills (sum of all bill amounts minus approved returns)',
        example: 15750.50,
        type: Number,
        format: 'decimal'
    })
    totalAmount: number;

    @ApiProperty({
        description: 'Total amount of completed payments received from this customer',
        example: 12500.00,
        type: Number,
        format: 'decimal'
    })
    paidAmount: number;

    @ApiProperty({
        description: 'Total amount of approved returns (deducted from total amount)',
        example: 500.00,
        type: Number,
        format: 'decimal'
    })
    returnAmount: number;

    @ApiProperty({
        description: 'Outstanding amount pending payment (totalAmount - paidAmount)',
        example: 3250.50,
        type: Number,
        format: 'decimal'
    })
    pendingAmount: number;

    @ApiProperty({
        description: 'Date and time when the customer account was created',
        example: '2024-01-15T10:30:00Z',
        type: String,
        format: 'date-time'
    })
    createdAt: Date;
}

export class CustomerAnalyticsResponseDto {
    @ApiProperty({
        description: 'Indicates if the request was successful',
        example: true,
        type: Boolean
    })
    success: boolean;

    @ApiProperty({
        description: 'Human-readable response message',
        example: 'Customer analytics retrieved successfully',
        type: String
    })
    message: string;

    @ApiProperty({
        description: 'Array of customers with their bill analytics data',
        type: [CustomerAnalyticsItemDto],
        isArray: true
    })
    data: CustomerAnalyticsItemDto[];

    @ApiProperty({
        description: 'Pagination metadata for the current response',
        type: 'object',
        properties: {
            currentPage: {
                type: 'number',
                description: 'Current page number',
                example: 1
            },
            totalPages: {
                type: 'number',
                description: 'Total number of pages available',
                example: 3
            },
            totalItems: {
                type: 'number',
                description: 'Total number of customers matching the filter',
                example: 25
            },
            itemsPerPage: {
                type: 'number',
                description: 'Number of items per page (limit)',
                example: 10
            },
            hasNextPage: {
                type: 'boolean',
                description: 'Whether there are more pages after the current one',
                example: true
            },
            hasPreviousPage: {
                type: 'boolean',
                description: 'Whether there are pages before the current one',
                example: false
            }
        },
        example: {
            currentPage: 1,
            totalPages: 3,
            totalItems: 25,
            itemsPerPage: 10,
            hasNextPage: true,
            hasPreviousPage: false
        }
    })
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        itemsPerPage: number;
        hasNextPage: boolean;
        hasPreviousPage: boolean;
    };
}
