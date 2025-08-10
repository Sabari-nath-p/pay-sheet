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
import { BillService } from './bill.service';
import { CreateBillDto, UpdateBillDto, BillFilterDto } from './dto/bill.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserTypesGuard } from '../auth/guards/roles.guard';
import { UserTypes } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Bills')
@Controller('bills')
@UseGuards(JwtAuthGuard, UserTypesGuard)
@ApiBearerAuth('JWT-auth')
export class BillController {
    constructor(private readonly billService: BillService) { }

    @Post()
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Create a new bill (Company Owner only)' })
    @ApiResponse({ status: 201, description: 'Bill created successfully' })
    @ApiResponse({ status: 409, description: 'Bill ID already exists' })
    @ApiResponse({ status: 403, description: 'Customer does not belong to your company' })
    create(@Body() createBillDto: CreateBillDto, @GetUser() user: any) {
        return this.billService.create(createBillDto, user.userId, user.companyId);
    }

    @Get()
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Get all bills for company (Company Owner only)' })
    @ApiResponse({ status: 200, description: 'Bills retrieved successfully' })
    @ApiQuery({ name: 'customerId', required: false, description: 'Filter by customer' })
    @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
    @ApiQuery({ name: 'fromDate', required: false, description: 'Filter from date' })
    @ApiQuery({ name: 'toDate', required: false, description: 'Filter to date' })
    findAll(@Query() filters: BillFilterDto, @GetUser() user: any) {
        return this.billService.findAll(user.companyId, filters);
    }

    @Get('summary')
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Get bill summary for company' })
    @ApiResponse({ status: 200, description: 'Bill summary retrieved successfully' })
    @ApiQuery({ name: 'customerId', required: false, description: 'Filter by customer' })
    getBillSummary(@Query('customerId') customerId: string, @GetUser() user: any) {
        return this.billService.getBillSummary(user.companyId, customerId);
    }

    @Get('my-bills')
    @UserTypes('customer')
    @ApiOperation({ summary: 'Get customer bills' })
    @ApiResponse({ status: 200, description: 'Customer bills retrieved successfully' })
    @ApiQuery({ name: 'status', required: false, description: 'Filter by status' })
    @ApiQuery({ name: 'fromDate', required: false, description: 'Filter from date' })
    @ApiQuery({ name: 'toDate', required: false, description: 'Filter to date' })
    getMyBills(@GetUser() user: any, @Query() filters: BillFilterDto) {
        return this.billService.getCustomerBills(user.userId, filters);
    }

    @Get(':id')
    @UserTypes('companyowner', 'customer')
    @ApiOperation({ summary: 'Get bill by ID' })
    @ApiResponse({ status: 200, description: 'Bill retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Bill not found' })
    findOne(@Param('id') id: string, @GetUser() user: any) {
        if (user.userType === 'companyowner') {
            return this.billService.findOne(id, user.companyId);
        } else if (user.userType === 'customer') {
            return this.billService.getCustomerBillById(id, user.userId);
        }
        throw new Error('Invalid user type');
    }

    @Patch(':id')
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Update bill (Company Owner only)' })
    @ApiResponse({ status: 200, description: 'Bill updated successfully' })
    @ApiResponse({ status: 404, description: 'Bill not found' })
    update(
        @Param('id') id: string,
        @Body() updateBillDto: UpdateBillDto,
        @GetUser() user: any,
    ) {
        return this.billService.update(id, updateBillDto, user.companyId);
    }

    @Delete(':id')
    @UserTypes('companyowner')
    @ApiOperation({ summary: 'Cancel bill (Company Owner only)' })
    @ApiResponse({ status: 200, description: 'Bill cancelled successfully' })
    @ApiResponse({ status: 404, description: 'Bill not found' })
    remove(@Param('id') id: string, @GetUser() user: any) {
        return this.billService.remove(id, user.companyId);
    }
}
