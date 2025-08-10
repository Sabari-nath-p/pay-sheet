import { Injectable, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
    AnalyticsFilterDto,
    SalesAnalyticsDto,
    PaymentAnalyticsDto,
    ActivityLogFilterDto,
    ActivityLogDto,
    PaginatedResponseDto
} from './dto/analytics.dto';
import { BillStatus, PaymentMethod } from '@prisma/client';

// Define user types enum
export enum UserType {
    SUPER_ADMIN = 'SUPER_ADMIN',
    COMPANY_OWNER = 'COMPANY_OWNER',
    CUSTOMER = 'CUSTOMER',
}

@Injectable()
export class AnalyticsService {
    constructor(private readonly prisma: PrismaService) { }

    async getSalesAnalytics(
        userId: string,
        userType: UserType,
        filters: AnalyticsFilterDto,
    ): Promise<SalesAnalyticsDto> {
        // Build where clause based on user type and filters
        const whereClause = await this.buildWhereClause(userId, userType, filters);

        // Get date range for filters
        const dateFilter = this.buildDateFilter(filters.fromDate, filters.toDate);

        // Combine filters
        const finalWhere = {
            ...whereClause,
            ...dateFilter,
        };

        // Get basic sales data
        const bills = await this.prisma.bill.findMany({
            where: finalWhere,
            include: {
                payments: true,
                customer: true,
            },
        });

        // Get returns separately since they're not directly related to bills
        const returns = await this.prisma.productReturn.findMany({
            where: finalWhere.companyId ? { companyId: finalWhere.companyId } : {},
        });

        // Calculate totals
        const totalSales = bills.reduce((sum, bill) => sum + Number(bill.amount), 0);
        const totalBills = bills.length;
        const totalPaid = bills.reduce((sum, bill) =>
            sum + bill.payments.reduce((pSum, payment) => pSum + Number(payment.amount), 0), 0);
        const totalReturns = returns.reduce((sum, ret) => sum + Number(ret.amount), 0);
        const totalPending = totalSales - totalPaid;
        const netRevenue = totalSales - totalReturns;
        const averageBillAmount = totalBills > 0 ? totalSales / totalBills : 0;
        const paymentCompletionRate = totalSales > 0 ? (totalPaid / totalSales) * 100 : 0;
        const returnRate = totalSales > 0 ? (totalReturns / totalSales) * 100 : 0;

        // Monthly breakdown
        const monthlySales = this.calculateMonthlySales(bills);

        // Bills by status
        const billsByStatus = this.calculateBillsByStatus(bills);

        // Payments by method
        const paymentsByMethod = this.calculatePaymentsByMethod(bills);

        // Top customers
        const topCustomers = this.calculateTopCustomers(bills).slice(0, 10);

        return {
            totalSales,
            totalBills,
            totalPaid,
            totalPending,
            totalReturns,
            netRevenue,
            averageBillAmount,
            paymentCompletionRate,
            returnRate,
            monthlySales,
            billsByStatus,
            paymentsByMethod,
            topCustomers,
        };
    }

    async getPaymentAnalytics(
        userId: string,
        userType: UserType,
        filters: AnalyticsFilterDto,
    ): Promise<PaymentAnalyticsDto> {
        const whereClause = await this.buildWhereClause(userId, userType, filters);
        const dateFilter = this.buildDateFilter(filters.fromDate, filters.toDate);
        const finalWhere = {
            ...whereClause,
            ...dateFilter,
        };

        const bills = await this.prisma.bill.findMany({
            where: finalWhere,
            include: {
                payments: true,
                customer: true,
            },
        });

        const totalAmountToPay = bills.reduce((sum, bill) => sum + Number(bill.amount), 0);
        const totalAmountPaid = bills.reduce((sum, bill) =>
            sum + bill.payments.reduce((pSum, payment) => pSum + Number(payment.amount), 0), 0);
        const outstandingBalance = totalAmountToPay - totalAmountPaid;

        // Calculate overdue amount (bills past due date)
        const now = new Date();
        const overdueBills = bills.filter(bill =>
            bill.dueDate && new Date(bill.dueDate) < now && bill.status !== BillStatus.PAID
        );
        const overdueAmount = overdueBills.reduce((sum, bill) =>
            sum + (Number(bill.amount) - bill.payments.reduce((pSum, payment) => pSum + Number(payment.amount), 0)), 0);

        // Calculate average payment time
        const paidBills = bills.filter(bill => bill.status === BillStatus.PAID);
        const averagePaymentTime = this.calculateAveragePaymentTime(paidBills);

        const pendingBillsCount = bills.filter(bill => bill.status === BillStatus.PENDING).length;
        const overdueBillsCount = overdueBills.length;

        // Monthly payment trends
        const monthlyPaymentTrends = this.calculateMonthlyPaymentTrends(bills);

        // Customer payment behavior
        const customerPaymentBehavior = this.calculateCustomerPaymentBehavior(bills);

        return {
            totalAmountToPay,
            totalAmountPaid,
            outstandingBalance,
            overdueAmount,
            averagePaymentTime,
            pendingBillsCount,
            overdueBillsCount,
            monthlyPaymentTrends,
            customerPaymentBehavior,
        };
    }

    async getActivityLogs(
        userId: string,
        userType: UserType,
        filters: ActivityLogFilterDto,
    ): Promise<PaginatedResponseDto<ActivityLogDto>> {
        // Build where clause for activity logs
        const whereClause: any = {};

        // User type access control
        if (userType === UserType.CUSTOMER) {
            // Customer can only see their own activities
            whereClause.customerId = userId;
        } else if (userType === UserType.COMPANY_OWNER) {
            // Company owner can see their company's activities
            const company = await this.prisma.company.findFirst({
                where: {
                    companyOwners: {
                        some: { id: userId }
                    }
                },
                select: { id: true },
            });
            if (!company) throw new ForbiddenException('Company not found');
            whereClause.companyId = company.id;
        }
        // SUPER_ADMIN can see all activities

        // Apply filters
        if (filters.customerId && userType === UserType.SUPER_ADMIN) {
            whereClause.customerId = filters.customerId;
        }

        if (filters.companyId && userType === UserType.SUPER_ADMIN) {
            whereClause.companyId = filters.companyId;
        }

        if (filters.activityType) {
            whereClause.activityType = filters.activityType;
        }

        if (filters.fromDate || filters.toDate) {
            whereClause.createdAt = {};
            if (filters.fromDate) {
                whereClause.createdAt.gte = new Date(filters.fromDate);
            }
            if (filters.toDate) {
                whereClause.createdAt.lte = new Date(filters.toDate);
            }
        }

        // Calculate pagination
        const page = filters.page || 1;
        const limit = filters.limit || 20;
        const skip = (page - 1) * limit;

        // Get total count
        const total = await this.prisma.activityLog.count({ where: whereClause });

        // Get paginated results
        const logs = await this.prisma.activityLog.findMany({
            where: whereClause,
            orderBy: { createdAt: 'desc' },
            skip,
            take: limit,
        });

        const totalPages = Math.ceil(total / limit);

        return {
            data: logs.map(log => ({
                id: log.id,
                activityType: log.activityType,
                description: log.description,
                performedBy: log.performedBy,
                userType: log.userType,
                customerId: log.customerId,
                companyId: log.companyId,
                entityId: log.entityId,
                entityType: log.entityType,
                metadata: log.metadata,
                createdAt: log.createdAt,
            })),
            total,
            page,
            limit,
            totalPages,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
        };
    }

    private async buildWhereClause(
        userId: string,
        userType: UserType,
        filters: AnalyticsFilterDto,
    ): Promise<any> {
        const whereClause: any = {};

        if (userType === UserType.CUSTOMER) {
            // Customer can only see their own bills
            whereClause.customerId = userId;
        } else if (userType === UserType.COMPANY_OWNER) {
            // Company owner can see all bills in their company
            const company = await this.prisma.company.findFirst({
                where: {
                    companyOwners: {
                        some: { id: userId }
                    }
                },
                select: { id: true },
            });
            if (!company) throw new ForbiddenException('Company not found');

            if (filters.customerId) {
                // Verify customer belongs to this company
                const customerCompany = await this.prisma.customerCompany.findFirst({
                    where: {
                        customerId: filters.customerId,
                        companyId: company.id
                    },
                });
                if (!customerCompany) throw new ForbiddenException('Customer not found in your company');
                whereClause.customerId = filters.customerId;
            } else {
                whereClause.customer = {
                    companies: {
                        some: { companyId: company.id }
                    }
                };
            }
        } else if (userType === UserType.SUPER_ADMIN) {
            // Super admin can see all bills with optional filters
            if (filters.customerId) {
                whereClause.customerId = filters.customerId;
            }
            if (filters.companyId) {
                whereClause.customer = { companyId: filters.companyId };
            }
        }

        return whereClause;
    }

    private buildDateFilter(fromDate?: string, toDate?: string): any {
        const dateFilter: any = {};

        if (fromDate || toDate) {
            dateFilter.createdAt = {};
            if (fromDate) {
                dateFilter.createdAt.gte = new Date(fromDate);
            }
            if (toDate) {
                dateFilter.createdAt.lte = new Date(toDate);
            }
        }

        return dateFilter;
    }

    private calculateMonthlySales(bills: any[]): any[] {
        const monthlyData: { [key: string]: any } = {};

        bills.forEach(bill => {
            const month = new Date(bill.createdAt).toISOString().substring(0, 7); // YYYY-MM

            if (!monthlyData[month]) {
                monthlyData[month] = {
                    month,
                    sales: 0,
                    paid: 0,
                    pending: 0,
                    returns: 0,
                    billCount: 0,
                };
            }

            const paidAmount = bill.payments.reduce((sum: number, payment: any) => sum + payment.amount, 0);
            const returnAmount = bill.returns.reduce((sum: number, ret: any) => sum + ret.amount, 0);

            monthlyData[month].sales += bill.totalAmount;
            monthlyData[month].paid += paidAmount;
            monthlyData[month].pending += (bill.totalAmount - paidAmount);
            monthlyData[month].returns += returnAmount;
            monthlyData[month].billCount += 1;
        });

        return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month));
    }

    private calculateBillsByStatus(bills: any[]): any {
        const statusData: any = {};

        bills.forEach(bill => {
            if (!statusData[bill.status]) {
                statusData[bill.status] = { count: 0, amount: 0 };
            }
            statusData[bill.status].count += 1;
            statusData[bill.status].amount += bill.totalAmount;
        });

        return statusData;
    }

    private calculatePaymentsByMethod(bills: any[]): any {
        const methodData: any = {};

        bills.forEach(bill => {
            bill.payments.forEach((payment: any) => {
                if (!methodData[payment.method]) {
                    methodData[payment.method] = { count: 0, amount: 0 };
                }
                methodData[payment.method].count += 1;
                methodData[payment.method].amount += payment.amount;
            });
        });

        return methodData;
    }

    private calculateTopCustomers(bills: any[]): any[] {
        const customerData: { [key: string]: any } = {};

        bills.forEach(bill => {
            const customerId = bill.customerId;

            if (!customerData[customerId]) {
                customerData[customerId] = {
                    customerId,
                    customerName: bill.customer.name,
                    totalSales: 0,
                    totalPaid: 0,
                    billCount: 0,
                };
            }

            const paidAmount = bill.payments.reduce((sum: number, payment: any) => sum + payment.amount, 0);

            customerData[customerId].totalSales += bill.totalAmount;
            customerData[customerId].totalPaid += paidAmount;
            customerData[customerId].billCount += 1;
        });

        return Object.values(customerData).sort((a: any, b: any) => b.totalSales - a.totalSales);
    }

    private calculateAveragePaymentTime(paidBills: any[]): number {
        if (paidBills.length === 0) return 0;

        const totalDays = paidBills.reduce((sum, bill) => {
            const createdDate = new Date(bill.createdAt);
            const lastPaymentDate = bill.payments.reduce((latest: Date, payment: any) => {
                const paymentDate = new Date(payment.createdAt);
                return paymentDate > latest ? paymentDate : latest;
            }, new Date(0));

            const daysDiff = Math.ceil((lastPaymentDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
            return sum + daysDiff;
        }, 0);

        return totalDays / paidBills.length;
    }

    private calculateMonthlyPaymentTrends(bills: any[]): any[] {
        const monthlyData: { [key: string]: any } = {};

        bills.forEach(bill => {
            const month = new Date(bill.createdAt).toISOString().substring(0, 7);

            if (!monthlyData[month]) {
                monthlyData[month] = {
                    month,
                    totalBilled: 0,
                    totalPaid: 0,
                    outstandingAtMonthEnd: 0,
                };
            }

            const paidAmount = bill.payments.reduce((sum: number, payment: any) => sum + payment.amount, 0);

            monthlyData[month].totalBilled += bill.totalAmount;
            monthlyData[month].totalPaid += paidAmount;
            monthlyData[month].outstandingAtMonthEnd += (bill.totalAmount - paidAmount);
        });

        return Object.values(monthlyData).sort((a: any, b: any) => a.month.localeCompare(b.month));
    }

    private calculateCustomerPaymentBehavior(bills: any[]): any[] {
        const customerData: { [key: string]: any } = {};

        bills.forEach(bill => {
            const customerId = bill.customerId;

            if (!customerData[customerId]) {
                customerData[customerId] = {
                    customerId,
                    customerName: bill.customer.name,
                    totalBilled: 0,
                    totalPaid: 0,
                    outstanding: 0,
                    paymentDays: [],
                    paymentScore: 0,
                };
            }

            const paidAmount = bill.payments.reduce((sum: number, payment: any) => sum + payment.amount, 0);

            customerData[customerId].totalBilled += bill.totalAmount;
            customerData[customerId].totalPaid += paidAmount;
            customerData[customerId].outstanding += (bill.totalAmount - paidAmount);

            // Calculate payment days for paid bills
            if (bill.status === BillStatus.PAID) {
                const createdDate = new Date(bill.createdAt);
                const lastPaymentDate = bill.payments.reduce((latest: Date, payment: any) => {
                    const paymentDate = new Date(payment.createdAt);
                    return paymentDate > latest ? paymentDate : latest;
                }, new Date(0));

                const daysDiff = Math.ceil((lastPaymentDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
                customerData[customerId].paymentDays.push(daysDiff);
            }
        });

        // Calculate averages and scores
        Object.values(customerData).forEach((customer: any) => {
            customer.averagePaymentDays = customer.paymentDays.length > 0
                ? customer.paymentDays.reduce((sum: number, days: number) => sum + days, 0) / customer.paymentDays.length
                : 0;

            // Payment score calculation (0-100)
            const paymentRatio = customer.totalBilled > 0 ? customer.totalPaid / customer.totalBilled : 0;
            const timeScore = Math.max(0, 100 - customer.averagePaymentDays); // Faster payment = higher score
            customer.paymentScore = Math.round((paymentRatio * 50) + (timeScore * 0.5));

            delete customer.paymentDays; // Remove internal calculation array
        });

        return Object.values(customerData).sort((a: any, b: any) => b.paymentScore - a.paymentScore);
    }
}
