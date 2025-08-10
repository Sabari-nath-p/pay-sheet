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
import { CompanyService } from './company.service';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserTypesGuard } from '../auth/guards/roles.guard';
import { UserTypes } from '../auth/decorators/roles.decorator';

@ApiTags('Companies')
@Controller('companies')
@UseGuards(JwtAuthGuard, UserTypesGuard)
@ApiBearerAuth('JWT-auth')
export class CompanyController {
    constructor(private readonly companyService: CompanyService) { }

    @Post()
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Create a new company (Super Admin only)' })
    @ApiResponse({ status: 201, description: 'Company created successfully' })
    @ApiResponse({ status: 409, description: 'Company with ID already exists' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    create(@Body() createCompanyDto: CreateCompanyDto) {
        return this.companyService.create(createCompanyDto);
    }

    @Get()
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Get all companies (Super Admin only)' })
    @ApiResponse({ status: 200, description: 'Companies retrieved successfully' })
    findAll() {
        return this.companyService.findAll();
    }

    @Get('company-id/:companyId')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Get company by company ID' })
    @ApiResponse({ status: 200, description: 'Company retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Company not found' })
    findByCompanyId(@Param('companyId') companyId: string) {
        return this.companyService.findByCompanyId(companyId);
    }

    @Get(':id')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Get company by ID' })
    @ApiResponse({ status: 200, description: 'Company retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Company not found' })
    findOne(@Param('id') id: string) {
        return this.companyService.findOne(id);
    }

    @Get(':id/stats')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Get company statistics' })
    @ApiResponse({ status: 200, description: 'Company statistics retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Company not found' })
    getStats(@Param('id') id: string) {
        return this.companyService.getCompanyStats(id);
    }

    @Patch(':id')
    @UserTypes('superadmin', 'companyowner')
    @ApiOperation({ summary: 'Update company' })
    @ApiResponse({ status: 200, description: 'Company updated successfully' })
    @ApiResponse({ status: 404, description: 'Company not found' })
    update(@Param('id') id: string, @Body() updateCompanyDto: UpdateCompanyDto) {
        return this.companyService.update(id, updateCompanyDto);
    }

    @Delete(':id')
    @UserTypes('superadmin')
    @ApiOperation({ summary: 'Deactivate company (Super Admin only)' })
    @ApiResponse({ status: 200, description: 'Company deactivated successfully' })
    @ApiResponse({ status: 404, description: 'Company not found' })
    remove(@Param('id') id: string) {
        return this.companyService.remove(id);
    }
}
