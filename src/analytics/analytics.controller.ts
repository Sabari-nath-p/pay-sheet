import {
    Controller,
    Get,
    Query,
    UseGuards,
    Request,
    ValidationPipe,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiQuery,
} from '@nestjs/swagger';
import { AnalyticsService, UserType } from './analytics.service';
import {
    AnalyticsFilterDto,
    SalesAnalyticsDto,
    PaymentAnalyticsDto,
    ActivityLogFilterDto,
    ActivityLogDto,
    PaginatedResponseDto,
} from './dto/analytics.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class AnalyticsController {
    constructor(private readonly analyticsService: AnalyticsService) { }

    @Get('sales')
    @ApiOperation({
        summary: 'Get sales analytics',
        description: 'Retrieve comprehensive sales analytics including total sales, payment status, trends, and customer insights. Access is controlled based on user type.',
    })
    @ApiResponse({
        status: 200,
        description: 'Sales analytics retrieved successfully',
        type: SalesAnalyticsDto,
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Insufficient permissions',
    })
    @ApiQuery({
        name: 'customerId',
        required: false,
        description: 'Filter by customer ID (Super Admin and Company Owner only)',
        type: String,
    })
    @ApiQuery({
        name: 'companyId',
        required: false,
        description: 'Filter by company ID (Super Admin only)',
        type: String,
    })
    @ApiQuery({
        name: 'fromDate',
        required: false,
        description: 'Start date for filtering (YYYY-MM-DD format)',
        type: String,
        example: '2024-01-01',
    })
    @ApiQuery({
        name: 'toDate',
        required: false,
        description: 'End date for filtering (YYYY-MM-DD format)',
        type: String,
        example: '2024-12-31',
    })
    async getSalesAnalytics(
        @Request() req: any,
        @Query(ValidationPipe) filters: AnalyticsFilterDto,
    ): Promise<SalesAnalyticsDto> {
        const { userId, userType } = this.extractUserInfo(req);
        return this.analyticsService.getSalesAnalytics(userId, userType, filters);
    }

    @Get('payments')
    @ApiOperation({
        summary: 'Get payment analytics',
        description: 'Retrieve detailed payment analytics including amounts to be paid, outstanding balances, overdue amounts, and customer payment behavior.',
    })
    @ApiResponse({
        status: 200,
        description: 'Payment analytics retrieved successfully',
        type: PaymentAnalyticsDto,
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Insufficient permissions',
    })
    @ApiQuery({
        name: 'customerId',
        required: false,
        description: 'Filter by customer ID (Super Admin and Company Owner only)',
        type: String,
    })
    @ApiQuery({
        name: 'companyId',
        required: false,
        description: 'Filter by company ID (Super Admin only)',
        type: String,
    })
    @ApiQuery({
        name: 'fromDate',
        required: false,
        description: 'Start date for filtering (YYYY-MM-DD format)',
        type: String,
        example: '2024-01-01',
    })
    @ApiQuery({
        name: 'toDate',
        required: false,
        description: 'End date for filtering (YYYY-MM-DD format)',
        type: String,
        example: '2024-12-31',
    })
    async getPaymentAnalytics(
        @Request() req: any,
        @Query(ValidationPipe) filters: AnalyticsFilterDto,
    ): Promise<PaymentAnalyticsDto> {
        const { userId, userType } = this.extractUserInfo(req);
        return this.analyticsService.getPaymentAnalytics(userId, userType, filters);
    }

    @Get('activity-logs')
    @ApiOperation({
        summary: 'Get activity logs',
        description: 'Retrieve paginated activity logs with filtering options. Customers see only their company activities, Company Owners see their company activities, Super Admins see all activities.',
    })
    @ApiResponse({
        status: 200,
        description: 'Activity logs retrieved successfully',
        type: PaginatedResponseDto,
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid or missing JWT token',
    })
    @ApiResponse({
        status: 403,
        description: 'Forbidden - Insufficient permissions',
    })
    @ApiQuery({
        name: 'customerId',
        required: false,
        description: 'Filter by customer ID (Super Admin only)',
        type: String,
    })
    @ApiQuery({
        name: 'companyId',
        required: false,
        description: 'Filter by company ID (Super Admin only)',
        type: String,
    })
    @ApiQuery({
        name: 'activityType',
        required: false,
        description: 'Filter by activity type',
        type: String,
        enum: ['BILL_CREATED', 'PAYMENT_MADE', 'RETURN_CREATED', 'BILL_UPDATED', 'PAYMENT_UPDATED', 'RETURN_UPDATED'],
    })
    @ApiQuery({
        name: 'fromDate',
        required: false,
        description: 'Start date for filtering (YYYY-MM-DD format)',
        type: String,
        example: '2024-01-01',
    })
    @ApiQuery({
        name: 'toDate',
        required: false,
        description: 'End date for filtering (YYYY-MM-DD format)',
        type: String,
        example: '2024-12-31',
    })
    @ApiQuery({
        name: 'page',
        required: false,
        description: 'Page number for pagination',
        type: Number,
        example: 1,
    })
    @ApiQuery({
        name: 'limit',
        required: false,
        description: 'Number of items per page',
        type: Number,
        example: 20,
    })
    async getActivityLogs(
        @Request() req: any,
        @Query(ValidationPipe) filters: ActivityLogFilterDto,
    ): Promise<PaginatedResponseDto<ActivityLogDto>> {
        const { userId, userType } = this.extractUserInfo(req);
        return this.analyticsService.getActivityLogs(userId, userType, filters);
    }

    /**
     * Extract user information from JWT token
     * This assumes the JWT payload contains userId and userType fields
     */
    private extractUserInfo(req: any): { userId: string; userType: UserType } {
        const user = req.user;

        // Determine user type based on the token structure
        // This logic depends on how your JWT auth is implemented
        let userType: UserType;

        if (user.superAdminId) {
            userType = UserType.SUPER_ADMIN;
            return { userId: user.superAdminId, userType };
        } else if (user.companyOwnerId) {
            userType = UserType.COMPANY_OWNER;
            return { userId: user.companyOwnerId, userType };
        } else if (user.customerId) {
            userType = UserType.CUSTOMER;
            return { userId: user.customerId, userType };
        }

        // Fallback - adjust based on your actual JWT structure
        throw new Error('Unable to determine user type from token');
    }
}
