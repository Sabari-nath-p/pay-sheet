import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto, UpdatePaymentDto, PaymentFilterDto, PaymentSummaryDto } from './dto/payment.dto';
import { PaymentMethod, BillStatus } from '@prisma/client';

@Injectable()
export class PaymentService {
    constructor(private prisma: PrismaService) { }

    async create(createPaymentDto: CreatePaymentDto, companyOwnerId: string, companyId: string) {
        // Check if voucher ID already exists for this company
        const existingPayment = await this.prisma.payment.findFirst({
            where: {
                voucherId: createPaymentDto.voucherId,
                companyId: companyId,
            },
        });

        if (existingPayment) {
            throw new ConflictException('Voucher ID already exists for this company');
        }

        // Verify customer belongs to this company
        const customerCompany = await this.prisma.customerCompany.findFirst({
            where: {
                customerId: createPaymentDto.customerId,
                companyId: companyId,
            },
        });

        if (!customerCompany) {
            throw new ForbiddenException('Customer does not belong to your company');
        }

        // If billId is provided, verify it belongs to the customer and company
        if (createPaymentDto.billId) {
            const bill = await this.prisma.bill.findFirst({
                where: {
                    id: createPaymentDto.billId,
                    customerId: createPaymentDto.customerId,
                    companyId: companyId,
                },
            });

            if (!bill) {
                throw new NotFoundException('Bill not found or does not belong to this customer');
            }
        }

        // Create payment
        const payment = await this.prisma.payment.create({
            data: {
                voucherId: createPaymentDto.voucherId,
                billId: createPaymentDto.billId,
                customerId: createPaymentDto.customerId,
                companyId: companyId,
                receivedById: companyOwnerId,
                paymentDate: new Date(createPaymentDto.paymentDate),
                amount: createPaymentDto.amount,
                description: createPaymentDto.description,
                paymentMethod: createPaymentDto.paymentMethod,
            },
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                bill: {
                    select: {
                        billId: true,
                        amount: true,
                        billDate: true,
                    },
                },
                receivedBy: {
                    select: {
                        name: true,
                        loginId: true,
                    },
                },
            },
        });

        // Update bill status if payment is linked to a bill
        if (createPaymentDto.billId) {
            await this.updateBillStatus(createPaymentDto.billId);
        }

        return payment;
    }

    private async updateBillStatus(billId: string) {
        const bill = await this.prisma.bill.findUnique({
            where: { id: billId },
            include: {
                payments: {
                    where: { status: 'COMPLETED' },
                },
            },
        });

        if (bill) {
            const totalPaid = bill.payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
            const billAmount = Number(bill.amount);

            let newStatus: BillStatus;
            if (totalPaid >= billAmount) {
                newStatus = BillStatus.PAID;
            } else if (totalPaid > 0) {
                newStatus = BillStatus.PARTIALLY_PAID;
            } else {
                newStatus = BillStatus.PENDING;
            }

            await this.prisma.bill.update({
                where: { id: billId },
                data: { status: newStatus },
            });
        }
    }

    async findAll(companyId: string, filters: PaymentFilterDto) {
        const where: any = {
            companyId: companyId,
        };

        if (filters.customerId) {
            where.customerId = filters.customerId;
        }

        if (filters.billId) {
            where.billId = filters.billId;
        }

        if (filters.paymentMethod) {
            where.paymentMethod = filters.paymentMethod;
        }

        if (filters.status) {
            where.status = filters.status;
        }

        if (filters.fromDate && filters.toDate) {
            where.paymentDate = {
                gte: new Date(filters.fromDate),
                lte: new Date(filters.toDate),
            };
        } else if (filters.fromDate) {
            where.paymentDate = {
                gte: new Date(filters.fromDate),
            };
        } else if (filters.toDate) {
            where.paymentDate = {
                lte: new Date(filters.toDate),
            };
        }

        return this.prisma.payment.findMany({
            where,
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                bill: {
                    select: {
                        billId: true,
                        amount: true,
                        billDate: true,
                    },
                },
                receivedBy: {
                    select: {
                        name: true,
                        loginId: true,
                    },
                },
            },
            orderBy: {
                paymentDate: 'desc',
            },
        });
    }

    async findOne(id: string, companyId: string) {
        const payment = await this.prisma.payment.findFirst({
            where: {
                id: id,
                companyId: companyId,
            },
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                        vat: true,
                    },
                },
                bill: {
                    select: {
                        billId: true,
                        amount: true,
                        billDate: true,
                        description: true,
                    },
                },
                company: {
                    select: {
                        name: true,
                        companyId: true,
                        address: true,
                        phone: true,
                        email: true,
                    },
                },
                receivedBy: {
                    select: {
                        name: true,
                        loginId: true,
                    },
                },
            },
        });

        if (!payment) {
            throw new NotFoundException('Payment not found');
        }

        return payment;
    }

    async update(id: string, updatePaymentDto: UpdatePaymentDto, companyId: string) {
        const payment = await this.prisma.payment.findFirst({
            where: {
                id: id,
                companyId: companyId,
            },
        });

        if (!payment) {
            throw new NotFoundException('Payment not found');
        }

        const updatedPayment = await this.prisma.payment.update({
            where: { id },
            data: updatePaymentDto,
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                bill: {
                    select: {
                        billId: true,
                        amount: true,
                        billDate: true,
                    },
                },
            },
        });

        // Update bill status if payment amount changed and linked to a bill
        if (payment.billId && updatePaymentDto.amount) {
            await this.updateBillStatus(payment.billId);
        }

        return updatedPayment;
    }

    async remove(id: string, companyId: string) {
        const payment = await this.prisma.payment.findFirst({
            where: {
                id: id,
                companyId: companyId,
            },
        });

        if (!payment) {
            throw new NotFoundException('Payment not found');
        }

        const cancelledPayment = await this.prisma.payment.update({
            where: { id },
            data: {
                status: 'CANCELLED',
            },
        });

        // Update bill status if payment was linked to a bill
        if (payment.billId) {
            await this.updateBillStatus(payment.billId);
        }

        return cancelledPayment;
    }

    async getPaymentSummary(companyId: string, customerId?: string): Promise<PaymentSummaryDto> {
        const where: any = { companyId, status: 'COMPLETED' };
        if (customerId) {
            where.customerId = customerId;
        }

        const payments = await this.prisma.payment.findMany({
            where,
            select: {
                amount: true,
                paymentMethod: true,
                paymentDate: true,
            },
        });

        const totalPayments = payments.length;
        const totalAmount = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

        // Group by payment method
        const byPaymentMethod: { [key in PaymentMethod]?: number } = {};
        payments.forEach(payment => {
            const method = payment.paymentMethod;
            byPaymentMethod[method] = (byPaymentMethod[method] || 0) + Number(payment.amount);
        });

        // Group by month
        const monthlyData: { [key: string]: { amount: number; count: number } } = {};
        payments.forEach(payment => {
            const monthKey = payment.paymentDate.toISOString().substring(0, 7); // YYYY-MM
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = { amount: 0, count: 0 };
            }
            monthlyData[monthKey].amount += Number(payment.amount);
            monthlyData[monthKey].count += 1;
        });

        const monthlyTotals = Object.entries(monthlyData)
            .map(([month, data]) => ({
                month,
                amount: data.amount,
                count: data.count,
            }))
            .sort((a, b) => a.month.localeCompare(b.month));

        return {
            totalPayments,
            totalAmount,
            byPaymentMethod,
            monthlyTotals,
        };
    }

    async getCustomerPayments(customerId: string, filters?: PaymentFilterDto) {
        const whereClause: any = {
            customerId: customerId,
        };

        // Apply filters if provided
        if (filters?.status) {
            whereClause.status = filters.status;
        }

        if (filters?.paymentMethod) {
            whereClause.paymentMethod = filters.paymentMethod;
        }

        if (filters?.billId) {
            whereClause.billId = filters.billId;
        }

        if (filters?.fromDate || filters?.toDate) {
            whereClause.paymentDate = {};
            if (filters.fromDate) {
                whereClause.paymentDate.gte = new Date(filters.fromDate);
            }
            if (filters.toDate) {
                whereClause.paymentDate.lte = new Date(filters.toDate);
            }
        }

        const payments = await this.prisma.payment.findMany({
            where: whereClause,
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                company: {
                    select: {
                        name: true,
                        companyId: true,
                    },
                },
                bill: {
                    select: {
                        billId: true,
                        amount: true,
                        billDate: true,
                        description: true,
                    },
                },
                receivedBy: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: {
                paymentDate: 'desc',
            },
        });

        return {
            success: true,
            message: 'Customer payments retrieved successfully',
            data: payments,
            total: payments.length,
        };
    }

    async getCustomerPaymentById(paymentId: string, customerId: string) {
        const payment = await this.prisma.payment.findFirst({
            where: {
                id: paymentId,
                customerId: customerId,
            },
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                company: {
                    select: {
                        name: true,
                        companyId: true,
                        address: true,
                        phone: true,
                        email: true,
                    },
                },
                bill: {
                    select: {
                        billId: true,
                        amount: true,
                        billDate: true,
                        description: true,
                    },
                },
                receivedBy: {
                    select: {
                        name: true,
                    },
                },
            },
        });

        if (!payment) {
            throw new NotFoundException('Payment not found or access denied');
        }

        return {
            success: true,
            message: 'Payment retrieved successfully',
            data: payment,
        };
    }
}
