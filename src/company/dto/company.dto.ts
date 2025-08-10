import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsEmail } from 'class-validator';

export class CreateCompanyDto {
    @ApiProperty({ description: 'Company ID (unique identifier)', example: 'COMP001' })
    @IsString()
    companyId: string;

    @ApiProperty({ description: 'Company name', example: 'Tech Solutions Ltd' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Company description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Company address', required: false })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiProperty({ description: 'Company phone', required: false })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty({ description: 'Company email', required: false })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ description: 'Company website', required: false })
    @IsOptional()
    @IsString()
    website?: string;

    @ApiProperty({ description: 'Bank name', required: false })
    @IsOptional()
    @IsString()
    bankName?: string;

    @ApiProperty({ description: 'Account number', required: false })
    @IsOptional()
    @IsString()
    accountNumber?: string;

    @ApiProperty({ description: 'Routing number', required: false })
    @IsOptional()
    @IsString()
    routingNumber?: string;

    @ApiProperty({ description: 'SWIFT code', required: false })
    @IsOptional()
    @IsString()
    swiftCode?: string;
}

export class UpdateCompanyDto {
    @ApiProperty({ description: 'Company name', required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ description: 'Company description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Company address', required: false })
    @IsOptional()
    @IsString()
    address?: string;

    @ApiProperty({ description: 'Company phone', required: false })
    @IsOptional()
    @IsString()
    phone?: string;

    @ApiProperty({ description: 'Company email', required: false })
    @IsOptional()
    @IsEmail()
    email?: string;

    @ApiProperty({ description: 'Company website', required: false })
    @IsOptional()
    @IsString()
    website?: string;

    @ApiProperty({ description: 'Bank name', required: false })
    @IsOptional()
    @IsString()
    bankName?: string;

    @ApiProperty({ description: 'Account number', required: false })
    @IsOptional()
    @IsString()
    accountNumber?: string;

    @ApiProperty({ description: 'Routing number', required: false })
    @IsOptional()
    @IsString()
    routingNumber?: string;

    @ApiProperty({ description: 'SWIFT code', required: false })
    @IsOptional()
    @IsString()
    swiftCode?: string;
}
