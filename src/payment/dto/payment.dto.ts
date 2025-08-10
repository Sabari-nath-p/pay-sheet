import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { PaymentMethod, PaymentStatus } from '@prisma/client';
import { Transform } from 'class-transformer';

export class CreatePaymentDto {
    @ApiProperty({ description: 'Payment voucher ID', example: 'VOUCHER001' })
    @IsString()
    voucherId: string;

    @ApiProperty({ description: 'Bill ID (optional)', required: false })
    @IsOptional()
    @IsString()
    billId?: string;

    @ApiProperty({ description: 'Customer ID', example: 'clx123...' })
    @IsString()
    customerId: string;

    @ApiProperty({ description: 'Payment date', example: '2024-01-15' })
    @IsDateString()
    paymentDate: string;

    @ApiProperty({ description: 'Payment amount', example: 500.00 })
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    amount: number;

    @ApiProperty({ description: 'Payment description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({
        description: 'Payment method',
        enum: PaymentMethod,
        example: PaymentMethod.CASH
    })
    @IsEnum(PaymentMethod)
    paymentMethod: PaymentMethod;
}

export class UpdatePaymentDto {
    @ApiProperty({ description: 'Payment amount', required: false })
    @IsOptional()
    @Transform(({ value }) => parseFloat(value))
    @IsNumber()
    amount?: number;

    @ApiProperty({ description: 'Payment description', required: false })
    @IsOptional()
    @IsString()
    description?: string;

    @ApiProperty({
        description: 'Payment method',
        enum: PaymentMethod,
        required: false
    })
    @IsOptional()
    @IsEnum(PaymentMethod)
    paymentMethod?: PaymentMethod;

    @ApiProperty({
        description: 'Payment status',
        enum: PaymentStatus,
        required: false
    })
    @IsOptional()
    @IsEnum(PaymentStatus)
    status?: PaymentStatus;
}

export class PaymentFilterDto {
    @ApiProperty({ description: 'Customer ID filter', required: false })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiProperty({ description: 'Bill ID filter', required: false })
    @IsOptional()
    @IsString()
    billId?: string;

    @ApiProperty({
        description: 'Payment method filter',
        enum: PaymentMethod,
        required: false
    })
    @IsOptional()
    @IsEnum(PaymentMethod)
    paymentMethod?: PaymentMethod;

    @ApiProperty({
        description: 'Payment status filter',
        enum: PaymentStatus,
        required: false
    })
    @IsOptional()
    @IsEnum(PaymentStatus)
    status?: PaymentStatus;

    @ApiProperty({ description: 'From date filter', required: false })
    @IsOptional()
    @IsDateString()
    fromDate?: string;

    @ApiProperty({ description: 'To date filter', required: false })
    @IsOptional()
    @IsDateString()
    toDate?: string;
}

export class PaymentSummaryDto {
    @ApiProperty({ description: 'Total payments count' })
    totalPayments: number;

    @ApiProperty({ description: 'Total amount received' })
    totalAmount: number;

    @ApiProperty({ description: 'Amount by payment method' })
    byPaymentMethod: {
        [key in PaymentMethod]?: number;
    };

    @ApiProperty({ description: 'Monthly payment totals' })
    monthlyTotals: {
        month: string;
        amount: number;
        count: number;
    }[];
}
