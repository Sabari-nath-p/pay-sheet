import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateSuperAdminDto {
    @ApiProperty({ description: 'Super admin name', example: 'John Super Admin' })
    @IsString()
    name: string;

    @ApiProperty({ description: 'Super admin email', example: 'superadmin@paysheet.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ description: 'Password', example: 'admin123', minLength: 6 })
    @IsString()
    @MinLength(6)
    password: string;
}

export class UpdateSuperAdminDto {
    @ApiProperty({ description: 'Super admin name', required: false })
    @IsString()
    name?: string;
}

export class SuperAdminLoginDto {
    @ApiProperty({ description: 'Email address', example: 'superadmin@paysheet.com' })
    @IsEmail()
    email: string;

    @ApiProperty({ description: 'Password', example: 'admin123' })
    @IsString()
    password: string;
}
