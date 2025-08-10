import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { BillStatus } from '@prisma/client';
import { Transform } from 'class-transformer';

export class CreateBillDto {
    @ApiProperty({ description: 'Bill ID (unique identifier)', example: 'BILL001' })
    @IsString()
    billId: string;

    @ApiProperty({ description: 'Customer ID', example: 'clx123...' })
    @IsString()
    customerId: string;

    @ApiProperty({ description: 'Bill date', example: '2024-01-15' })
    @IsDateString()
    billDate: string;

    @ApiProperty({ description: 'Bill amount', example: 1000.50 })
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    amount: number;

    @ApiProperty({ description: 'Bill description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Due date', required: false })
    @IsOptional()
    @IsDateString()
    dueDate?: string;
}

export class UpdateBillDto {
    @ApiProperty({ description: 'Bill amount', required: false })
    @IsOptional()
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    amount?: number;

    @ApiProperty({ description: 'Bill description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({ description: 'Bill status', enum: BillStatus, required: false })
    @IsOptional()
    @IsEnum(BillStatus)
    status?: BillStatus;

    @ApiProperty({ description: 'Due date', required: false })
    @IsOptional()
    @IsDateString()
    dueDate?: string;
}

export class BillFilterDto {
    @ApiProperty({ description: 'Customer ID filter', required: false })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiProperty({ description: 'Bill status filter', enum: BillStatus, required: false })
    @IsOptional()
    @IsEnum(BillStatus)
    status?: BillStatus;

    @ApiProperty({ description: 'From date filter', required: false })
    @IsOptional()
    @IsDateString()
    fromDate?: string;

    @ApiProperty({ description: 'To date filter', required: false })
    @IsOptional()
    @IsDateString()
    toDate?: string;
}

export class BillSummaryDto {
    @ApiProperty({ description: 'Total bills count' })
    totalBills: number;

    @ApiProperty({ description: 'Total amount' })
    totalAmount: number;

    @ApiProperty({ description: 'Paid amount' })
    paidAmount: number;

    @ApiProperty({ description: 'Pending amount' })
    pendingAmount: number;

    @ApiProperty({ description: 'Overdue amount' })
    overdueAmount: number;
}
