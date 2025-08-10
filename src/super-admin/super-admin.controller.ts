import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
} from '@nestjs/swagger';
import { SuperAdminService } from './super-admin.service';
import { CreateSuperAdminDto, UpdateSuperAdminDto } from './dto/super-admin.dto';

@ApiTags('Super Admin')
@Controller('super-admin')
export class SuperAdminController {
    constructor(private readonly superAdminService: SuperAdminService) { }

    @Post()
    @ApiOperation({ summary: 'Create a new super admin' })
    @ApiResponse({ status: 201, description: 'Super admin created successfully' })
    @ApiResponse({ status: 409, description: 'Super admin with email already exists' })
    create(@Body() createSuperAdminDto: CreateSuperAdminDto) {
        return this.superAdminService.create(createSuperAdminDto);
    }

    @Get()
    @ApiOperation({ summary: 'Get all super admins' })
    @ApiResponse({ status: 200, description: 'Super admins retrieved successfully' })
    findAll() {
        return this.superAdminService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get super admin by ID' })
    @ApiResponse({ status: 200, description: 'Super admin retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Super admin not found' })
    findOne(@Param('id') id: string) {
        return this.superAdminService.findOne(id);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update super admin' })
    @ApiResponse({ status: 200, description: 'Super admin updated successfully' })
    @ApiResponse({ status: 404, description: 'Super admin not found' })
    update(@Param('id') id: string, @Body() updateSuperAdminDto: UpdateSuperAdminDto) {
        return this.superAdminService.update(id, updateSuperAdminDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Deactivate super admin' })
    @ApiResponse({ status: 200, description: 'Super admin deactivated successfully' })
    @ApiResponse({ status: 404, description: 'Super admin not found' })
    remove(@Param('id') id: string) {
        return this.superAdminService.remove(id);
    }
}
