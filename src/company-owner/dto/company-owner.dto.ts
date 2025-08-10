import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class CreateCompanyOwnerDto {
    @ApiProperty({ description: 'Company owner name', example: 'John Company Owner' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Login ID (alpha-numeric)', example: 'compowner001' })
    @IsString()
    loginId: string;

    @ApiProperty({ description: 'Password', example: 'password123', minLength: 6 })
    @IsString()
    @MinLength(6)
    password: string;

    @ApiProperty({ description: 'Company ID', example: 'COMP001' })
    @IsString()
    companyId: string;
}

export class UpdateCompanyOwnerDto {
    @ApiProperty({ description: 'Company owner name', required: false })
    @IsString()
    name?: string;
}

export class CompanyOwnerLoginDto {
    @ApiProperty({ description: 'Login ID', example: 'compowner001' })
    @IsString()
    loginId: string;

    @ApiProperty({ description: 'Password', example: 'password123' })
    @IsString()
    password: string;
}
