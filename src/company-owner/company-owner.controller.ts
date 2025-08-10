import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    UseGuards,
    Query
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth
} from '@nestjs/swagger';
import { CompanyOwnerService } from './company-owner.service';
import { CreateCompanyOwnerDto, UpdateCompanyOwnerDto } from './dto/company-owner.dto';
import { CustomerAnalyticsFilterDto, CustomerAnalyticsResponseDto } from './dto/customer-analytics.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserTypesGuard } from '../auth/guards/roles.guard';
import { UserTypes } from '../auth/decorators/roles.decorator';
import { GetUser } from '../auth/decorators/get-user.decorator';

@ApiTags('Company Owners')
@Controller('company-owners')
@UseGuards(JwtAuthGuard, UserTypesGuard)
@ApiBearerAuth('JWT-auth')
export class CompanyOwnerController {
    constructor(private readonly companyOwnerService: CompanyOwnerService) { }

    @Post()
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Create a new company owner (Super Admin only)' })
    @ApiResponse({ status: 201, description: 'Company owner created successfully' })
    @ApiResponse({ status: 409, description: 'Company owner with login ID already exists' })
    @ApiResponse({ status: 400, description: 'Bad request or company not found' })
    create(@Body() createCompanyOwnerDto: CreateCompanyOwnerDto) {
        return this.companyOwnerService.create(createCompanyOwnerDto);
    }

    @Get('customer-analytics')
    @UserTypes('companyowner')
    @ApiOperation({
        summary: 'Get customer analytics with bills summary'
    })
    @ApiResponse({
        status: 200,
        description: 'Customer analytics retrieved successfully',
        type: CustomerAnalyticsResponseDto
    })
    getCustomerAnalytics(
        @GetUser() user: any,
        @Query() filterDto: CustomerAnalyticsFilterDto
    ) {
        return this.companyOwnerService.getCustomerAnalytics(user.userId, filterDto);
    }

    @Get()
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Get all company owners (Super Admin only)' })
    @ApiResponse({ status: 200, description: 'Company owners retrieved successfully' })
    findAll() {
        return this.companyOwnerService.findAll();
    }

    @Get('by-company/:companyId')
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Get company owners by company ID (Super Admin only)' })
    @ApiResponse({ status: 200, description: 'Company owners retrieved successfully' })
    findByCompany(@Param('companyId') companyId: string) {
        return this.companyOwnerService.findByCompany(companyId);
    }

    @Get(':id')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Get company owner by ID' })
    @ApiResponse({ status: 200, description: 'Company owner retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Company owner not found' })
    findOne(@Param('id') id: string) {
        return this.companyOwnerService.findOne(id);
    }

    @Patch(':id')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Update company owner' })
    @ApiResponse({ status: 200, description: 'Company owner updated successfully' })
    @ApiResponse({ status: 404, description: 'Company owner not found' })
    update(@Param('id') id: string, @Body() updateCompanyOwnerDto: UpdateCompanyOwnerDto) {
        return this.companyOwnerService.update(id, updateCompanyOwnerDto);
    }

    @Delete(':id')
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Deactivate company owner (Super Admin only)' })
    @ApiResponse({ status: 200, description: 'Company owner deactivated successfully' })
    @ApiResponse({ status: 404, description: 'Company owner not found' })
    remove(@Param('id') id: string) {
        return this.companyOwnerService.remove(id);
    }
}
