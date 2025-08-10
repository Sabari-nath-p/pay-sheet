import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ProductReturnService } from './product-return.service';
import { CreateProductReturnDto, UpdateProductReturnDto, ProductReturnFilterDto } from './dto/product-return.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserTypes } from '../auth/decorators/roles.decorator';
import { UserTypesGuard } from '../auth/guards/roles.guard';
import { UserType } from '../analytics/analytics.service';

@ApiTags('Product Returns')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, UserTypesGuard)
@Controller('product-returns')
export class ProductReturnController {
    constructor(private readonly productReturnService: ProductReturnService) { }

    // Helper method to convert string user type to enum
    private getUserTypeEnum(userTypeString: string): UserType {
        switch (userTypeString) {
            case 'superadmin':
                return UserType.SUPER_ADMIN;
            case 'companyowner':
                return UserType.COMPANY_OWNER;
            case 'customer':
                return UserType.CUSTOMER;
            default:
                throw new Error(`Invalid user type: ${userTypeString}`);
        }
    }

    // Helper method to get user ID
    private getUserId(user: any): string {
        return user.userId || user.sub;
    }

    @Post()
    @UserTypes('companyowner', 'superadmin')
    @ApiOperation({ summary: 'Create a new product return' })
    @ApiResponse({ status: 201, description: 'Product return created successfully' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 409, description: 'Return ID already exists' })
    create(@Body() createDto: CreateProductReturnDto, @Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.create(createDto, userType, userId);
    }

    @Get()
    @UserTypes('companyowner', 'customer', 'superadmin')
    @ApiOperation({ summary: 'Get all product returns with filters' })
    @ApiResponse({ status: 200, description: 'Product returns retrieved successfully' })
    findAll(@Query() filters: ProductReturnFilterDto, @Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.findAll(filters, userType, userId);
    }

    @Get('summary')
    @UserTypes('companyowner', 'customer', 'superadmin')
    @ApiOperation({ summary: 'Get product returns summary' })
    @ApiResponse({ status: 200, description: 'Returns summary retrieved successfully' })
    getSummary(@Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.getSummary(userType, userId);
    }

    @Get(':id')
    @UserTypes('companyowner', 'customer', 'superadmin')
    @ApiOperation({ summary: 'Get product return by ID' })
    @ApiResponse({ status: 200, description: 'Product return retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Product return not found' })
    findOne(@Param('id') id: string, @Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.findOne(id, userType, userId);
    }

    @Patch(':id')
    @UserTypes('companyowner', 'superadmin')
    @ApiOperation({ summary: 'Update product return' })
    @ApiResponse({ status: 200, description: 'Product return updated successfully' })
    @ApiResponse({ status: 404, description: 'Product return not found' })
    update(@Param('id') id: string, @Body() updateDto: UpdateProductReturnDto, @Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.update(id, updateDto, userType, userId);
    }

    @Delete(':id')
    @UserTypes('companyowner', 'superadmin')
    @ApiOperation({ summary: 'Delete product return' })
    @ApiResponse({ status: 200, description: 'Product return deleted successfully' })
    @ApiResponse({ status: 404, description: 'Product return not found' })
    remove(@Param('id') id: string, @Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.remove(id, userType, userId);
    }

    @Get('return-id/:returnId')
    @UserTypes('companyowner', 'customer', 'superadmin')
    @ApiOperation({ summary: 'Get product return by return ID' })
    @ApiResponse({ status: 200, description: 'Product return retrieved successfully' })
    @ApiResponse({ status: 404, description: 'Product return not found' })
    findByReturnId(@Param('returnId') returnId: string, @Req() req: any) {
        const userType = this.getUserTypeEnum(req.user.userType);
        const userId = this.getUserId(req.user);
        return this.productReturnService.findByReturnId(returnId, userType, userId);
    }
}
