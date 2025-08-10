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

    @ApiProperty({ description: 'Shop description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Company ID to link customer to', example: 'COMP001' })
    @IsString()
    companyId: string;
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
