import { Controller, Post, Body, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SuperAdminLoginDto, CompanyOwnerLoginDto, CustomerLoginDto, UnifiedLoginDto, LoginResponseDto } from './dto/auth.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { GetUser } from './decorators/get-user.decorator';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) { }

    @Post('login')
    @ApiOperation({
        summary: 'Unified login for all user types with auto-detection',
        description: 'Login endpoint that automatically detects user type based on identifier format. Returns user type in response along with token and user data.'
    })
    @ApiResponse({
        status: 200,
        description: 'Login successful - returns access token, user data, and detected user type',
        type: LoginResponseDto,
    })
    @ApiResponse({ status: 401, description: 'Invalid credentials or user not found' })
    async unifiedLogin(@Body() loginDto: UnifiedLoginDto) {
        return this.authService.unifiedLogin(loginDto);
    }

    @Post('superadmin/login')
    @ApiOperation({ summary: 'SuperAdmin login with email' })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
        type: LoginResponseDto,
    })
    @ApiResponse({ status: 401, description: 'Invalid credentials' })
    async loginSuperAdmin(@Body() loginDto: SuperAdminLoginDto) {
        return this.authService.loginSuperAdmin(loginDto);
    }

    @Post('companyowner/login')
    @ApiOperation({ summary: 'Company Owner login with loginId' })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
        type: LoginResponseDto,
    })
    @ApiResponse({ status: 401, description: 'Invalid credentials' })
    async loginCompanyOwner(@Body() loginDto: CompanyOwnerLoginDto) {
        return this.authService.loginCompanyOwner(loginDto);
    }

    @Post('customer/login')
    @ApiOperation({ summary: 'Customer login with customerId' })
    @ApiResponse({
        status: 200,
        description: 'Login successful',
        type: LoginResponseDto,
    })
    @ApiResponse({ status: 401, description: 'Invalid credentials' })
    async loginCustomer(@Body() loginDto: CustomerLoginDto) {
        return this.authService.loginCustomer(loginDto);
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({ summary: 'Get current user profile' })
    @ApiResponse({ status: 200, description: 'Profile retrieved successfully' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    async getProfile(@GetUser() user: any) {
        return this.authService.getProfile(user.userId || user.sub, user.userType);
    }

    @Post('bootstrap')
    @ApiOperation({ summary: 'Bootstrap initial superadmin (Development only)' })
    @ApiResponse({ status: 201, description: 'SuperAdmin created successfully' })
    @ApiResponse({ status: 409, description: 'SuperAdmin already exists' })
    async bootstrap() {
        return this.authService.bootstrapSuperAdmin();
    }
}
