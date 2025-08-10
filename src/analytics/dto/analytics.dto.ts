import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsDateString, IsString, IsNumber, IsEnum } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { BillStatus, PaymentMethod, ReturnStatus } from '@prisma/client';

export class AnalyticsFilterDto {
    @ApiProperty({ description: 'Customer ID filter (admin only)', required: false })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiProperty({ description: 'Company ID filter (customer use)', required: false })
    @IsOptional()
    @IsString()
    companyId?: string;

    @ApiProperty({ description: 'From date filter', required: false, example: '2024-01-01' })
    @IsOptional()
    @IsDateString()
    fromDate?: string;

    @ApiProperty({ description: 'To date filter', required: false, example: '2024-12-31' })
    @IsOptional()
    @IsDateString()
    toDate?: string;

    @ApiProperty({ description: 'Page number for pagination', required: false, default: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number = 1;

    @ApiProperty({ description: 'Items per page', required: false, default: 10 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number = 10;
}

export class SalesAnalyticsDto {
    @ApiProperty({ description: 'Total sales amount' })
    totalSales: number;

    @ApiProperty({ description: 'Total bills count' })
    totalBills: number;

    @ApiProperty({ description: 'Total amount paid' })
    totalPaid: number;

    @ApiProperty({ description: 'Total amount pending' })
    totalPending: number;

    @ApiProperty({ description: 'Total returns amount' })
    totalReturns: number;

    @ApiProperty({ description: 'Net revenue (sales - returns)' })
    netRevenue: number;

    @ApiProperty({ description: 'Average bill amount' })
    averageBillAmount: number;

    @ApiProperty({ description: 'Payment completion rate (%)' })
    paymentCompletionRate: number;

    @ApiProperty({ description: 'Return rate (%)' })
    returnRate: number;

    @ApiProperty({ description: 'Monthly sales breakdown' })
    monthlySales: {
        month: string;
        sales: number;
        paid: number;
        pending: number;
        returns: number;
        billCount: number;
    }[];

    @ApiProperty({ description: 'Bills by status' })
    billsByStatus: {
        [key in BillStatus]?: {
            count: number;
            amount: number;
        };
    };

    @ApiProperty({ description: 'Payments by method' })
    paymentsByMethod: {
        [key in PaymentMethod]?: {
            count: number;
            amount: number;
        };
    };

    @ApiProperty({ description: 'Top customers by sales' })
    topCustomers: {
        customerId: string;
        customerName: string;
        totalSales: number;
        totalPaid: number;
        billCount: number;
    }[];
}

export class PaymentAnalyticsDto {
    @ApiProperty({ description: 'Total amount to be paid' })
    totalAmountToPay: number;

    @ApiProperty({ description: 'Total amount already paid' })
    totalAmountPaid: number;

    @ApiProperty({ description: 'Outstanding balance' })
    outstandingBalance: number;

    @ApiProperty({ description: 'Overdue amount' })
    overdueAmount: number;

    @ApiProperty({ description: 'Average payment time (days)' })
    averagePaymentTime: number;

    @ApiProperty({ description: 'Pending bills count' })
    pendingBillsCount: number;

    @ApiProperty({ description: 'Overdue bills count' })
    overdueBillsCount: number;

    @ApiProperty({ description: 'Payment trends by month' })
    monthlyPaymentTrends: {
        month: string;
        totalBilled: number;
        totalPaid: number;
        outstandingAtMonthEnd: number;
    }[];

    @ApiProperty({ description: 'Customer payment behavior' })
    customerPaymentBehavior: {
        customerId: string;
        customerName: string;
        totalBilled: number;
        totalPaid: number;
        outstanding: number;
        averagePaymentDays: number;
        paymentScore: number; // 0-100 based on payment behavior
    }[];
}

export class ActivityLogFilterDto {
    @ApiProperty({ description: 'Customer ID filter (admin only)', required: false })
    @IsOptional()
    @IsString()
    customerId?: string;

    @ApiProperty({ description: 'Company ID filter', required: false })
    @IsOptional()
    @IsString()
    companyId?: string;

    @ApiProperty({ description: 'Activity type filter', required: false })
    @IsOptional()
    @IsEnum(['BILL_CREATED', 'PAYMENT_MADE', 'RETURN_CREATED', 'BILL_UPDATED', 'PAYMENT_UPDATED', 'RETURN_UPDATED'])
    activityType?: string;

    @ApiProperty({ description: 'From date filter', required: false })
    @IsOptional()
    @IsDateString()
    fromDate?: string;

    @ApiProperty({ description: 'To date filter', required: false })
    @IsOptional()
    @IsDateString()
    toDate?: string;

    @ApiProperty({ description: 'Page number for pagination', required: false, default: 1 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    page?: number = 1;

    @ApiProperty({ description: 'Items per page', required: false, default: 20 })
    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    limit?: number = 20;
}

export class ActivityLogDto {
    @ApiProperty({ description: 'Log entry ID' })
    id: string;

    @ApiProperty({ description: 'Activity type' })
    activityType: string;

    @ApiProperty({ description: 'Activity description' })
    description: string;

    @ApiProperty({ description: 'User who performed the activity' })
    performedBy: string;

    @ApiProperty({ description: 'User type who performed the activity' })
    userType: string;

    @ApiProperty({ description: 'Customer ID related to activity' })
    customerId?: string;

    @ApiProperty({ description: 'Company ID related to activity' })
    companyId?: string;

    @ApiProperty({ description: 'Related entity ID (bill, payment, return)' })
    entityId?: string;

    @ApiProperty({ description: 'Related entity type' })
    entityType?: string;

    @ApiProperty({ description: 'Additional metadata' })
    metadata?: any;

    @ApiProperty({ description: 'Timestamp of activity' })
    createdAt: Date;
}

export class PaginatedResponseDto<T> {
    @ApiProperty({ description: 'Data items' })
    data: T[];

    @ApiProperty({ description: 'Total count of items' })
    total: number;

    @ApiProperty({ description: 'Current page number' })
    page: number;

    @ApiProperty({ description: 'Items per page' })
    limit: number;

    @ApiProperty({ description: 'Total pages available' })
    totalPages: number;

    @ApiProperty({ description: 'Whether there are more pages' })
    hasNextPage: boolean;

    @ApiProperty({ description: 'Whether there are previous pages' })
    hasPrevPage: boolean;
}
