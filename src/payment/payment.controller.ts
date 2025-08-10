import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Query,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
    ApiQuery,
} from '@nestjs/swagger';
import { PaymentService } from './payment.service';
import { CreatePaymentDto, UpdatePaymentDto, PaymentFilterDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserTypesGuard } from '../auth/guards/roles.guard';
import { UserTypes } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard, UserTypesGuard)
@ApiBearerAuth('JWT-auth')
export class PaymentController {
    constructor(private readonly paymentService: PaymentService) { }

    @Post()
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Record a new payment (Company Owner only)' })
    @ApiResponse({ status: 201, description: 'Payment recorded successfully' })
    @ApiResponse({ status: 409, description: 'Voucher ID already exists' })
    @ApiResponse({ status: 403, description: 'Customer does not belong to your company' })
    create(@Body() createPaymentDto: CreatePaymentDto, @GetUser() user: any) {
        return this.paymentService.create(createPaymentDto, user.userId, user.companyId);
    }

    @Get()
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Get all payments for company (Company Owner only)' })
    @ApiResponse({ status: 200, description: 'Payments retrieved successfully' })
    @ApiQuery({ name: 'customerId', required: false, description: 'Filter by customer' })
    @ApiQuery({ name: 'billId', required: false, description: 'Filter by bill' })
    @ApiQuery({ name: 'paymentMethod', required: false, description: 'Filter by payment method' })
    @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
    @ApiQuery({ name: 'fromDate', required: false, description: 'Filter from date' })
    @ApiQuery({ name: 'toDate', required: false, description: 'Filter to date' })
    findAll(@Query() filters: PaymentFilterDto, @GetUser() user: any) {
        return this.paymentService.findAll(user.companyId, filters);
    }

    @Get('summary')
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Get payment summary for company' })
    @ApiResponse({ status: 200, description: 'Payment summary retrieved successfully' })
    @ApiQuery({ name: 'customerId', required: false, description: 'Filter by customer' })
    getPaymentSummary(@Query('customerId') customerId: string, @GetUser() user: any) {
        return this.paymentService.getPaymentSummary(user.companyId, customerId);
    }

    @Get('my-payments')
    @UserTypes('customer')
    @ApiOperation({ summary: 'Get customer payments' })
    @ApiResponse({ status: 200, description: 'Customer payments retrieved successfully' })
    @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
    @ApiQuery({ name: 'paymentMethod', required: false, description: 'Filter by payment method' })
    @ApiQuery({ name: 'billId', required: false, description: 'Filter by bill' })
    @ApiQuery({ name: 'fromDate', required: false, description: 'Filter from date' })
    @ApiQuery({ name: 'toDate', required: false, description: 'Filter to date' })
    getMyPayments(@GetUser() user: any, @Query() filters: PaymentFilterDto) {
        return this.paymentService.getCustomerPayments(user.userId, filters);
    }

    @Get(':id')
    @UserTypes('companyowner', 'customer')
    @ApiOperation({ summary: 'Get payment by ID' })
    @ApiResponse({ status: 200, description: 'Payment retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Payment not found' })
    findOne(@Param('id') id: string, @GetUser() user: any) {
        if (user.userType === 'companyowner') {
            return this.paymentService.findOne(id, user.companyId);
        } else if (user.userType === 'customer') {
            return this.paymentService.getCustomerPaymentById(id, user.userId);
        }
        throw new Error('Invalid user type');
    }

    @Patch(':id')
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Update payment (Company Owner only)' })
    @ApiResponse({ status: 200, description: 'Payment updated successfully' })
    @ApiResponse({ status: 404, description: 'Payment not found' })
    update(
        @Param('id') id: string,
        @Body() updatePaymentDto: UpdatePaymentDto,
        @GetUser() user: any,
    ) {
        return this.paymentService.update(id, updatePaymentDto, user.companyId);
    }

    @Delete(':id')
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Cancel payment (Company Owner only)' })
    @ApiResponse({ status: 200, description: 'Payment cancelled successfully' })
    @ApiResponse({ status: 404, description: 'Payment not found' })
    remove(@Param('id') id: string, @GetUser() user: any) {
        return this.paymentService.remove(id, user.companyId);
    }
}
