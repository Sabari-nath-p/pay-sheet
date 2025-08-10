import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth
} from '@nestjs/swagger';
import { CustomerService } from './customer.service';
import {
    CreateCustomerDto,
    UpdateCustomerDto,
    LinkCustomerToCompanyDto,
    CustomerAnalyticsResponseDto
} from './dto/customer.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserTypesGuard } from '../auth/guards/roles.guard';
import { UserTypes } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Customers')
@Controller('customers')
@UseGuards(JwtAuthGuard, UserTypesGuard)
@ApiBearerAuth('JWT-auth')
export class CustomerController {
    constructor(private readonly customerService: CustomerService) { }

    @Post()
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ 
        summary: 'Create a new customer',
        description: 'Creates a new customer. For company owners, the customer is automatically linked to their company. Super admins can create customers without company association.'
    })
    @ApiResponse({ status: 201, description: 'Customer created successfully' })
    @ApiResponse({ status: 409, description: 'Customer with ID already exists' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    create(@Body() createCustomerDto: CreateCustomerDto, @GetUser() user: any) {
        return this.customerService.create(createCustomerDto, user);
    }

    @Get('my-analytics')
    @UserTypes('customer')
    @ApiOperation({ 
        summary: 'Get customer analytics summary',
        description: 'Retrieves comprehensive analytics for the authenticated customer including bills, payments, returns, and calculated totals'
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Customer analytics retrieved successfully',
        type: CustomerAnalyticsResponseDto
    })
    getMyAnalytics(@GetUser() user: any) {
        return this.customerService.getCustomerAnalytics(user.userId);
    }

    @Get()
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Get all customers' })
    @ApiResponse({ status: 200, description: 'Customers retrieved successfully' })
    findAll() {
        return this.customerService.findAll();
    }

    @Get(':id')
    @UserTypes('superadmin', 'companyowner', 'customer')
    @ApiOperation({ summary: 'Get customer by ID' })
    @ApiResponse({ status: 200, description: 'Customer retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Customer not found' })
    findOne(@Param('id') id: string) {
        return this.customerService.findOne(id);
    }

    @Patch(':id')
    @UserTypes('superadmin', 'companyowner', 'customer')
    @ApiOperation({ summary: 'Update customer' })
    @ApiResponse({ status: 200, description: 'Customer updated successfully' })
    @ApiResponse({ status: 404, description: 'Customer not found' })
    update(@Param('id') id: string, @Body() updateCustomerDto: UpdateCustomerDto) {
        return this.customerService.update(id, updateCustomerDto);
    }

    @Delete(':id')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Deactivate customer' })
    @ApiResponse({ status: 200, description: 'Customer deactivated successfully' })
    @ApiResponse({ status: 404, description: 'Customer not found' })
    remove(@Param('id') id: string) {
        return this.customerService.remove(id);
    }

    @Post('link-to-company')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Link customer to company' })
    @ApiResponse({ status: 201, description: 'Customer linked to company successfully' })
    @ApiResponse({ status: 404, description: 'Customer or company not found' })
    @ApiResponse({ status: 409, description: 'Customer already linked to company' })
    linkToCompany(@Body() linkDto: LinkCustomerToCompanyDto) {
        return this.customerService.linkToCompany(linkDto.customerId, linkDto.companyId);
    }
}
