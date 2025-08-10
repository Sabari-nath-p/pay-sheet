import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyOwnerDto, UpdateCompanyOwnerDto } from './dto/company-owner.dto';
import { CustomerAnalyticsFilterDto, CustomerAnalyticsResponseDto, CustomerAnalyticsItemDto } from './dto/customer-analytics.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CompanyOwnerService {
    constructor(private prisma: PrismaService) { }

    async create(createCompanyOwnerDto: CreateCompanyOwnerDto) {
        try {
            // Check if company owner with this loginId already exists
            const existingCompanyOwner = await this.prisma.companyOwner.findUnique({
                where: { loginId: createCompanyOwnerDto.loginId },
            });

            if (existingCompanyOwner) {
                throw new ConflictException(`Company owner with login ID ${createCompanyOwnerDto.loginId} already exists`);
            }

            // Check if company exists
            const company = await this.prisma.company.findUnique({
                where: { id: createCompanyOwnerDto.companyId },
            });

            if (!company) {
                throw new BadRequestException('Company not found');
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(createCompanyOwnerDto.password, 10);

            // Create company owner
            const companyOwner = await this.prisma.companyOwner.create({
                data: {
                    name: createCompanyOwnerDto.name,
                    loginId: createCompanyOwnerDto.loginId,
                    password: hashedPassword,
                    companyId: createCompanyOwnerDto.companyId,
                },
                select: {
                    id: true,
                    name: true,
                    loginId: true,
                    companyId: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    company: {
                        select: {
                            id: true,
                            name: true,
                            companyId: true,
                        },
                    },
                },
            });

            return {
                success: true,
                message: 'Company owner created successfully',
                data: companyOwner,
            };
        } catch (error) {
            if (error instanceof ConflictException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('Failed to create company owner: ' + error.message);
        }
    }

    async findAll() {
        try {
            const companyOwners = await this.prisma.companyOwner.findMany({
                select: {
                    id: true,
                    name: true,
                    loginId: true,
                    companyId: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    company: {
                        select: {
                            id: true,
                            name: true,
                            companyId: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            return {
                success: true,
                message: 'Company owners retrieved successfully',
                data: companyOwners,
            };
        } catch (error) {
            throw new BadRequestException('Failed to retrieve company owners: ' + error.message);
        }
    }

    async findOne(id: string) {
        try {
            const companyOwner = await this.prisma.companyOwner.findUnique({
                where: { id },
                select: {
                    id: true,
                    name: true,
                    loginId: true,
                    companyId: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    company: {
                        select: {
                            id: true,
                            name: true,
                            companyId: true,
                            description: true,
                            address: true,
                            phone: true,
                            email: true,
                        },
                    },
                },
            });

            if (!companyOwner) {
                throw new NotFoundException('Company owner not found');
            }

            return {
                success: true,
                message: 'Company owner retrieved successfully',
                data: companyOwner,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to retrieve company owner: ' + error.message);
        }
    }

    async findByCompany(companyId: string) {
        try {
            const companyOwners = await this.prisma.companyOwner.findMany({
                where: { companyId },
                select: {
                    id: true,
                    name: true,
                    loginId: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            return {
                success: true,
                message: 'Company owners retrieved successfully',
                data: companyOwners,
            };
        } catch (error) {
            throw new BadRequestException('Failed to retrieve company owners: ' + error.message);
        }
    }

    async update(id: string, updateCompanyOwnerDto: UpdateCompanyOwnerDto) {
        try {
            const existingCompanyOwner = await this.prisma.companyOwner.findUnique({
                where: { id },
            });

            if (!existingCompanyOwner) {
                throw new NotFoundException('Company owner not found');
            }

            const companyOwner = await this.prisma.companyOwner.update({
                where: { id },
                data: updateCompanyOwnerDto,
                select: {
                    id: true,
                    name: true,
                    loginId: true,
                    companyId: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    company: {
                        select: {
                            id: true,
                            name: true,
                            companyId: true,
                        },
                    },
                },
            });

            return {
                success: true,
                message: 'Company owner updated successfully',
                data: companyOwner,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to update company owner: ' + error.message);
        }
    }

    async remove(id: string) {
        try {
            const existingCompanyOwner = await this.prisma.companyOwner.findUnique({
                where: { id },
            });

            if (!existingCompanyOwner) {
                throw new NotFoundException('Company owner not found');
            }

            // Deactivate company owner instead of deleting
            const companyOwner = await this.prisma.companyOwner.update({
                where: { id },
                data: { isActive: false },
                select: {
                    id: true,
                    name: true,
                    loginId: true,
                    isActive: true,
                },
            });

            return {
                success: true,
                message: 'Company owner deactivated successfully',
                data: companyOwner,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to deactivate company owner: ' + error.message);
        }
    }

    async getCustomerAnalytics(
        companyOwnerId: string,
        filterDto: CustomerAnalyticsFilterDto
    ): Promise<CustomerAnalyticsResponseDto> {
        try {
            // First, verify the company owner exists and get their company
            const companyOwner = await this.prisma.companyOwner.findUnique({
                where: { id: companyOwnerId },
                select: {
                    id: true,
                    companyId: true,
                    company: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                },
            });

            if (!companyOwner) {
                throw new NotFoundException('Company owner not found');
            }

            const { page = 1, limit = 10, customerId } = filterDto;
            const skip = (page - 1) * limit;

            // Build where clause for filtering
            const whereClause: any = {};

            // Filter customers that are linked to this company owner's company
            whereClause.companies = {
                some: {
                    companyId: companyOwner.companyId,
                },
            };

            // Optional customer ID filter
            if (customerId) {
                whereClause.customerId = {
                    contains: customerId,
                };
            }

            // Get total count for pagination
            const totalCount = await this.prisma.customer.count({
                where: whereClause,
            });

            // Get customers with their bill analytics
            const customers = await this.prisma.customer.findMany({
                where: whereClause,
                select: {
                    id: true,
                    customerId: true,
                    shopName: true,
                    phoneNumber: true,
                    vat: true,
                    description: true,
                    isActive: true,
                    createdAt: true,
                    bills: {
                        where: {
                            companyId: companyOwner.companyId,
                        },
                        select: {
                            id: true,
                            amount: true,
                            status: true,
                        },
                    },
                    payments: {
                        where: {
                            companyId: companyOwner.companyId,
                        },
                        select: {
                            id: true,
                            amount: true,
                            status: true,
                        },
                    },
                    returns: {
                        where: {
                            companyId: companyOwner.companyId,
                        },
                        select: {
                            id: true,
                            amount: true,
                            status: true,
                        },
                    },
                },
                skip,
                take: limit,
                orderBy: {
                    createdAt: 'desc',
                },
            });

            // Calculate analytics for each customer
            const customersWithAnalytics: CustomerAnalyticsItemDto[] = customers.map(customer => {
                const totalBills = customer.bills.length;
                const billsAmount = customer.bills.reduce((sum, bill) => sum + Number(bill.amount), 0);

                // Calculate total return amount (all returns, regardless of status)
                const returnsAmount = customer.returns.reduce((sum, returnItem) => sum + Number(returnItem.amount), 0);

                console.log(`Customer ${customer.customerId}: Bills=${billsAmount}, Returns=${returnsAmount}`);

                const totalAmount = billsAmount - returnsAmount; // Subtract all returns from bills
                const paidAmount = customer.payments
                    .filter(payment => payment.status === 'COMPLETED')
                    .reduce((sum, payment) => sum + Number(payment.amount), 0);
                const pendingAmount = Math.max(0, totalAmount - paidAmount);

                return {
                    id: customer.id,
                    customerId: customer.customerId,
                    shopName: customer.shopName,
                    phoneNumber: customer.phoneNumber,
                    vat: customer.vat,
                    description: customer.description,
                    isActive: customer.isActive,
                    totalBills,
                    totalAmount: Number(totalAmount.toFixed(2)),
                    paidAmount: Number(paidAmount.toFixed(2)),
                    returnAmount: Number(returnsAmount.toFixed(2)),
                    pendingAmount: Number(pendingAmount.toFixed(2)),
                    createdAt: customer.createdAt,
                } as CustomerAnalyticsItemDto;
            });

            // Calculate pagination metadata
            const totalPages = Math.ceil(totalCount / limit);
            const hasNextPage = page < totalPages;
            const hasPreviousPage = page > 1;

            return {
                success: true,
                message: 'Customer analytics retrieved successfully',
                data: customersWithAnalytics,
                pagination: {
                    currentPage: page,
                    totalPages,
                    totalItems: totalCount,
                    itemsPerPage: limit,
                    hasNextPage,
                    hasPreviousPage,
                },
            };

        } catch (error) {
            if (error instanceof NotFoundException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('Failed to retrieve customer analytics: ' + error.message);
        }
    }
}
