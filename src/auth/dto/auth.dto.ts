import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, MinLength, IsString, IsIn } from 'class-validator';

export class UnifiedLoginDto {
    @ApiProperty({
        description: 'Login identifier (email for superadmin, loginId for company owner, customerId for customer)',
        example: 'superadmin@paysheet.com',
    })
    @IsString()
    @IsNotEmpty()
    identifier: string;

    @ApiProperty({
        description: 'Password',
        example: 'admin123',
        minLength: 6,
    })
    @IsNotEmpty()
    @MinLength(6)
    password: string;
}

export class SuperAdminLoginDto {
    @ApiProperty({
        description: 'Super admin email address',
        example: 'superadmin@paysheet.com',
    })
    @IsString()
    @IsNotEmpty()
    email: string;

    @ApiProperty({
        description: 'Password',
        example: 'admin123',
        minLength: 6,
    })
    @IsNotEmpty()
    @MinLength(6)
    password: string;
}

export class CompanyOwnerLoginDto {
    @ApiProperty({
        description: 'Company owner login ID',
        example: 'techowner001',
    })
    @IsString()
    @IsNotEmpty()
    loginId: string;

    @ApiProperty({
        description: 'Password',
        example: 'admin123',
        minLength: 6,
    })
    @IsNotEmpty()
    @MinLength(6)
    password: string;
}

export class CustomerLoginDto {
    @ApiProperty({
        description: 'Customer ID',
        example: 'CUST001',
    })
    @IsString()
    @IsNotEmpty()
    customerId: string;

    @ApiProperty({
        description: 'Password',
        example: 'admin123',
        minLength: 6,
    })
    @IsNotEmpty()
    @MinLength(6)
    password: string;
}

export class LoginResponseDto {
    @ApiProperty({
        description: 'JWT access token',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    })
    access_token: string;

    @ApiProperty({
        description: 'User information',
    })
    user: {
        id: string;
        userType: 'superadmin' | 'companyowner' | 'customer';
        name?: string;
        email?: string;
        loginId?: string;
        customerId?: string;
        companyId?: string;
    };
}
