import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { ReturnStatus } from '@prisma/client';
import { Transform } from 'class-transformer';

export class CreateProductReturnDto {
    @ApiProperty({ description: 'Return ID (unique identifier) - auto-generated if not provided', example: 'RET001', required: false })
    @IsOptional()
    @IsString()
    returnId?: string;

    @ApiProperty({ description: 'Customer ID', example: 'clx123...' })
    @IsString()
    customerId: string;

    @ApiProperty({ description: 'Return date', example: '2024-01-15' })
    @IsDateString()
    returnDate: string;

    @ApiProperty({ description: 'Value of returned products', example: 250.00 })
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    amount: number;

    @ApiProperty({ description: 'Description of returned products', example: 'Defective electronics items' })
    @IsString()
    description: string;

    @ApiProperty({ description: 'Reason for return', required: false })
    @IsOptional()
    @IsString()
    reason?: string;
}

export class UpdateProductReturnDto {
    @ApiProperty({ description: 'Value of returned products', required: false })
    @IsOptional()
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    amount?: number;

    @ApiProperty({ description: 'Description of returned products', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Reason for return', required: false })
    @IsOptional()
    @IsString()
    reason?: string;

    @ApiProperty({
        description: 'Return status',
        enum: ReturnStatus,
        required: false
    })
    @IsOptional()
    @IsEnum(ReturnStatus)
    status?: ReturnStatus;
}

export class ProductReturnFilterDto {
    @ApiProperty({ description: 'Customer ID filter', required: false })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiProperty({
        description: 'Return status filter',
        enum: ReturnStatus,
        required: false
    })
    @IsOptional()
    @IsEnum(ReturnStatus)
    status?: ReturnStatus;

    @ApiProperty({ description: 'From date filter', required: false })
    @IsOptional()
    @IsDateString()
    fromDate?: string;

    @ApiProperty({ description: 'To date filter', required: false })
    @IsOptional()
    @IsDateString()
    toDate?: string;
}

export class ProductReturnSummaryDto {
    @ApiProperty({ description: 'Total returns count' })
    totalReturns: number;

    @ApiProperty({ description: 'Total return value' })
    totalAmount: number;

    @ApiProperty({ description: 'Pending returns count' })
    pendingReturns: number;

    @ApiProperty({ description: 'Approved returns value' })
    approvedAmount: number;

    @ApiProperty({ description: 'Monthly return totals' })
    monthlyTotals: {
        month: string;
        amount: number;
        count: number;
    }[];

    @ApiProperty({ description: 'Returns by status' })
    byStatus: {
        [key in ReturnStatus]?: {
            count: number;
            amount: number;
        };
    };
}
