import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, IsOptional } from 'class-validator';

export class CreateCustomerDto {
    @ApiProperty({ description: 'Customer ID (alpha-numeric login ID)', example: 'CUST001' })
    @IsString()
    customerId: string;

    @ApiProperty({ description: 'Phone number', example: '+1-555-1001' })
    @IsString()
    phoneNumber: string;

    @ApiProperty({ description: 'Password', example: 'password123', minLength: 6 })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ description: 'Shop name', example: 'Quick Mart Store' })
    @IsString()
    shopName: string;

    @ApiProperty({ description: 'VAT number', required: false })
    @IsOptional()
    @IsString()
    vat?: string;

    @ApiProperty({ 
        description: 'Shop description', 
        required: false,
        example: 'A convenience store specializing in quick purchases'
    })
    @IsOptional()
    @IsString()
    description?: string;
}

export class UpdateCustomerDto {
    @ApiProperty({ description: 'Phone number', required: false })
    @IsOptional()
    @IsString()
    phoneNumber?: string;

    @ApiProperty({ description: 'Shop name', required: false })
    @IsOptional()
    @IsString()
    shopName?: string;

    @ApiProperty({ description: 'VAT number', required: false })
    @IsOptional()
    @IsString()
    vat?: string;

    @ApiProperty({ description: 'Shop description', required: false })
    @IsOptional()
    @IsString()
    description?: string;
}

export class CustomerLoginDto {
    @ApiProperty({ description: 'Customer ID', example: 'CUST001' })
    @IsString()
    customerId: string;

    @ApiProperty({ description: 'Password', example: 'password123' })
    @IsString()
    password: string;
}

export class LinkCustomerToCompanyDto {
    @ApiProperty({ description: 'Customer ID', example: 'clx123...' })
    @IsString()
    customerId: string;

    @ApiProperty({ description: 'Company ID', example: 'clx456...' })
    @IsString()
    companyId: string;
}

export class CustomerAnalyticsResponseDto {
    @ApiProperty({ description: 'Total number of bills', example: 15 })
    totalBills: number;

    @ApiProperty({ description: 'Total amount of all bills', example: 5000.50 })
    totalBillAmount: number;

    @ApiProperty({ description: 'Total number of payments made', example: 10 })
    totalPayments: number;

    @ApiProperty({ description: 'Total amount of all payments', example: 3500.25 })
    totalPaymentAmount: number;

    @ApiProperty({ description: 'Total number of returns', example: 2 })
    totalReturns: number;

    @ApiProperty({ description: 'Total amount of all returns', example: 250.00 })
    totalReturnAmount: number;

    @ApiProperty({ description: 'Pending payment amount (bills - payments)', example: 1500.25 })
    pendingPayment: number;

    @ApiProperty({ description: 'Net amount (bills - payments - returns)', example: 1250.25 })
    netAmount: number;

    @ApiProperty({ description: 'Customer ID', example: 'clx123...' })
    customerId: string;
}
