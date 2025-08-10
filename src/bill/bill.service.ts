import { Injectable, NotFoundException, ForbiddenException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBillDto, UpdateBillDto, BillFilterDto, BillSummaryDto } from './dto/bill.dto';
import { BillStatus } from '@prisma/client';

@Injectable()
export class BillService {
    constructor(private prisma: PrismaService) { }

    async create(createBillDto: CreateBillDto, companyOwnerId: string, companyId: string) {
        // Check if bill ID already exists for this company
        const existingBill = await this.prisma.bill.findFirst({
            where: {
                billId: createBillDto.billId,
                companyId: companyId,
            },
        });

        if (existingBill) {
            throw new ConflictException('Bill ID already exists for this company');
        }

        // Verify customer belongs to this company
        const customerCompany = await this.prisma.customerCompany.findFirst({
            where: {
                customerId: createBillDto.customerId,
                companyId: companyId,
            },
        });

        if (!customerCompany) {
            throw new ForbiddenException('Customer does not belong to your company');
        }

        return this.prisma.bill.create({
            data: {
                billId: createBillDto.billId,
                customerId: createBillDto.customerId,
                companyId: companyId,
                createdById: companyOwnerId,
                billDate: new Date(createBillDto.billDate),
                amount: createBillDto.amount,
                description: createBillDto.description,
                dueDate: createBillDto.dueDate ? new Date(createBillDto.dueDate) : null,
            },
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                createdBy: {
                    select: {
                        name: true,
                        loginId: true,
                    },
                },
                payments: {
                    select: {
                        amount: true,
                        paymentDate: true,
                        paymentMethod: true,
                    },
                },
            },
        });
    }

    async findAll(companyId: string, filters: BillFilterDto) {
        const where: any = {
            companyId: companyId,
        };

        if (filters.customerId) {
            where.customerId = filters.customerId;
        }

        if (filters.status) {
            where.status = filters.status;
        }

        if (filters.fromDate && filters.toDate) {
            where.billDate = {
                gte: new Date(filters.fromDate),
                lte: new Date(filters.toDate),
            };
        } else if (filters.fromDate) {
            where.billDate = {
                gte: new Date(filters.fromDate),
            };
        } else if (filters.toDate) {
            where.billDate = {
                lte: new Date(filters.toDate),
            };
        }

        return this.prisma.bill.findMany({
            where,
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                createdBy: {
                    select: {
                        name: true,
                        loginId: true,
                    },
                },
                payments: {
                    select: {
                        amount: true,
                        paymentDate: true,
                        paymentMethod: true,
                        status: true,
                    },
                },
                _count: {
                    select: {
                        payments: true,
                    },
                },
            },
            orderBy: {
                billDate: 'desc',
            },
        });
    }

    async findOne(id: string, companyId: string) {
        const bill = await this.prisma.bill.findFirst({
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
                company: {
                    select: {
                        name: true,
                        companyId: true,
                        address: true,
                        phone: true,
                        email: true,
                    },
                },
                createdBy: {
                    select: {
                        name: true,
                        loginId: true,
                    },
                },
                payments: {
                    select: {
                        id: true,
                        voucherId: true,
                        amount: true,
                        paymentDate: true,
                        paymentMethod: true,
                        status: true,
                        description: true,
                    },
                    orderBy: {
                        paymentDate: 'desc',
                    },
                },
            },
        });

        if (!bill) {
            throw new NotFoundException('Bill not found');
        }

        // Calculate totals
        const totalPaid = bill.payments
            .filter(p => p.status === 'COMPLETED')
            .reduce((sum, payment) => sum + Number(payment.amount), 0);

        const remainingAmount = Number(bill.amount) - totalPaid;

        return {
            ...bill,
            totalPaid,
            remainingAmount,
            isFullyPaid: remainingAmount <= 0,
        };
    }

    async update(id: string, updateBillDto: UpdateBillDto, companyId: string) {
        const bill = await this.prisma.bill.findFirst({
            where: {
                id: id,
                companyId: companyId,
            },
        });

        if (!bill) {
            throw new NotFoundException('Bill not found');
        }

        return this.prisma.bill.update({
            where: { id },
            data: updateBillDto,
            include: {
                customer: {
                    select: {
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                    },
                },
                payments: {
                    select: {
                        amount: true,
                        paymentDate: true,
                        paymentMethod: true,
                    },
                },
            },
        });
    }

    async remove(id: string, companyId: string) {
        const bill = await this.prisma.bill.findFirst({
            where: {
                id: id,
                companyId: companyId,
            },
        });

        if (!bill) {
            throw new NotFoundException('Bill not found');
        }

        return this.prisma.bill.update({
            where: { id },
            data: {
                status: BillStatus.CANCELLED,
            },
        });
    }

    async getBillSummary(companyId: string, customerId?: string): Promise<BillSummaryDto> {
        const where: any = { companyId };
        if (customerId) {
            where.customerId = customerId;
        }

        const bills = await this.prisma.bill.findMany({
            where,
            include: {
                payments: {
                    where: { status: 'COMPLETED' },
                },
            },
        });

        const totalBills = bills.length;
        const totalAmount = bills.reduce((sum, bill) => sum + Number(bill.amount), 0);
        const paidAmount = bills.reduce((sum, bill) => {
            const billPaid = bill.payments.reduce((pSum, payment) => pSum + Number(payment.amount), 0);
            return sum + billPaid;
        }, 0);
        const pendingAmount = totalAmount - paidAmount;

        // Calculate overdue amount
        const today = new Date();
        const overdueAmount = bills
            .filter(bill => {
                const isPaid = bill.payments.reduce((sum, p) => sum + Number(p.amount), 0) >= Number(bill.amount);
                return !isPaid && bill.dueDate && new Date(bill.dueDate) < today;
            })
            .reduce((sum, bill) => {
                const billPaid = bill.payments.reduce((pSum, payment) => pSum + Number(payment.amount), 0);
                return sum + (Number(bill.amount) - billPaid);
            }, 0);

        return {
            totalBills,
            totalAmount,
            paidAmount,
            pendingAmount,
            overdueAmount,
        };
    }

    async getCustomerBills(customerId: string, filters?: BillFilterDto) {
        const whereClause: any = {
            customerId: customerId,
        };

        // Apply filters if provided
        if (filters?.status) {
            whereClause.status = filters.status;
        }

        if (filters?.fromDate || filters?.toDate) {
            whereClause.billDate = {};
            if (filters.fromDate) {
                whereClause.billDate.gte = new Date(filters.fromDate);
            }
            if (filters.toDate) {
                whereClause.billDate.lte = new Date(filters.toDate);
            }
        }

        const bills = await this.prisma.bill.findMany({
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
                createdBy: {
                    select: {
                        name: true,
                    },
                },
                payments: {
                    select: {
                        amount: true,
                        paymentDate: true,
                        paymentMethod: true,
                        status: true,
                    },
                },
            },
            orderBy: {
                billDate: 'desc',
            },
        });

        return {
            success: true,
            message: 'Customer bills retrieved successfully',
            data: bills,
            total: bills.length,
        };
    }

    async getCustomerBillById(billId: string, customerId: string) {
        const bill = await this.prisma.bill.findFirst({
            where: {
                id: billId,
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
                createdBy: {
                    select: {
                        name: true,
                    },
                },
            },
        });

        if (!bill) {
            throw new NotFoundException('Bill not found or access denied');
        }

        return {
            success: true,
            message: 'Bill retrieved successfully',
            data: bill,
        };
    }
}
