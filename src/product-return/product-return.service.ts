import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductReturnDto, UpdateProductReturnDto, ProductReturnFilterDto, ProductReturnSummaryDto } from './dto/product-return.dto';
import { UserType } from '../analytics/analytics.service';

// Define ReturnStatus enum to match Prisma schema
enum ReturnStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    PROCESSED = 'PROCESSED'
}

@Injectable()
export class ProductReturnService {
    constructor(private prisma: PrismaService) { }

    // Generate auto return ID
    async generateReturnId(): Promise<string> {
        const latestReturn = await this.prisma.productReturn.findFirst({
            orderBy: { createdAt: 'desc' },
            select: { returnId: true }
        });

        if (!latestReturn) {
            return 'RET001';
        }

        // Extract numeric part and increment
        const numericPart = latestReturn.returnId.replace('RET', '');
        const nextNumber = parseInt(numericPart) + 1;
        return `RET${nextNumber.toString().padStart(3, '0')}`;
    }

    // Create new product return
    async create(createDto: CreateProductReturnDto, userType: UserType, userId: string) {
        try {
            // Auto-generate returnId if not provided
            if (!createDto.returnId) {
                createDto.returnId = await this.generateReturnId();
            }

            // Validate return ID uniqueness for company
            const existingReturn = await this.findByReturnId(createDto.returnId, userType, userId);
            if (existingReturn) {
                throw new ConflictException(`Return with ID ${createDto.returnId} already exists`);
            }

            // Get customer and validate access
            const customer = await this.validateCustomerAccess(createDto.customerId, userType, userId);

            // Determine companyId and processedById based on user type
            let companyId: string;
            let processedById: string;

            if (userType === UserType.COMPANY_OWNER) {
                const customerCompany = await this.prisma.customerCompany.findFirst({
                    where: {
                        customerId: createDto.customerId,
                        company: {
                            companyOwners: {
                                some: { id: userId }
                            }
                        }
                    }
                });

                if (!customerCompany) {
                    throw new BadRequestException('Customer not associated with your company');
                }

                companyId = customerCompany.companyId;
                processedById = userId;
            } else if (userType === UserType.SUPER_ADMIN) {
                // For super admin, we need to get the first company associated with the customer
                const customerCompany = await this.prisma.customerCompany.findFirst({
                    where: { customerId: createDto.customerId },
                    include: {
                        company: {
                            include: { companyOwners: { take: 1 } }
                        }
                    }
                });

                if (!customerCompany || !customerCompany.company.companyOwners[0]) {
                    throw new BadRequestException('No company owner found for this customer');
                }

                companyId = customerCompany.companyId;
                processedById = customerCompany.company.companyOwners[0].id;
            } else {
                throw new BadRequestException('Only company owners and super admins can create returns');
            }

            const productReturn = await this.prisma.productReturn.create({
                data: {
                    returnId: createDto.returnId,
                    customerId: createDto.customerId,
                    companyId: companyId,
                    processedById: processedById,
                    returnDate: new Date(createDto.returnDate),
                    amount: createDto.amount,
                    description: createDto.description,
                    reason: createDto.reason || null,
                    status: ReturnStatus.PENDING
                },
                include: {
                    customer: {
                        select: {
                            id: true,
                            customerId: true,
                            shopName: true,
                            phoneNumber: true
                        }
                    }
                }
            });

            return {
                success: true,
                message: 'Product return created successfully',
                data: productReturn
            };
        } catch (error) {
            if (error instanceof ConflictException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('Failed to create product return: ' + error.message);
        }
    }

    // Get all returns with filters
    async findAll(filters: ProductReturnFilterDto, userType: UserType, userId: string) {
        try {
            const whereClause: any = {};

            // Apply access control based on user type
            if (userType === UserType.COMPANY_OWNER) {
                // Company owners see returns from their company's customers
                whereClause.customer = {
                    companies: {
                        some: {
                            company: {
                                companyOwners: {
                                    some: { id: userId }
                                }
                            }
                        }
                    }
                };
            } else if (userType === UserType.CUSTOMER) {
                // Customers only see their own returns
                whereClause.customerId = userId;
            }
            // Super admin sees all returns

            // Apply filters
            if (filters.customerId) {
                whereClause.customerId = filters.customerId;
            }
            if (filters.status) {
                whereClause.status = filters.status;
            }
            if (filters.fromDate && filters.toDate) {
                whereClause.returnDate = {
                    gte: new Date(filters.fromDate),
                    lte: new Date(filters.toDate)
                };
            }

            const skip = 0; // No pagination properties in the DTO
            const take = 10; // Default limit

            const [returns, total] = await Promise.all([
                this.prisma.productReturn.findMany({
                    where: whereClause,
                    include: {
                        customer: {
                            select: {
                                id: true,
                                customerId: true,
                                shopName: true,
                                phoneNumber: true
                            }
                        },
                        processedBy: {
                            select: {
                                id: true,
                                name: true,
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' },
                    skip,
                    take
                }),
                this.prisma.productReturn.count({ where: whereClause })
            ]);

            return {
                success: true,
                data: returns,
                pagination: {
                    page: 1,
                    limit: 10,
                    total,
                    totalPages: Math.ceil(total / 10)
                }
            };
        } catch (error) {
            throw new BadRequestException('Failed to fetch product returns: ' + error.message);
        }
    }

    // Get return by ID
    async findOne(id: string, userType: UserType, userId: string) {
        try {
            const whereClause: any = { id };

            // Apply access control
            if (userType === UserType.COMPANY_OWNER) {
                whereClause.customer = {
                    companies: {
                        some: {
                            company: {
                                companyOwners: {
                                    some: { id: userId }
                                }
                            }
                        }
                    }
                };
            } else if (userType === UserType.CUSTOMER) {
                whereClause.customerId = userId;
            }

            const productReturn = await this.prisma.productReturn.findFirst({
                where: whereClause,
                include: {
                    customer: {
                        select: {
                            id: true,
                            customerId: true,
                            shopName: true,
                            phoneNumber: true
                        }
                    },
                    processedBy: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            });

            if (!productReturn) {
                throw new NotFoundException('Product return not found');
            }

            return {
                success: true,
                data: productReturn
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to fetch product return: ' + error.message);
        }
    }

    // Update return
    async update(id: string, updateDto: UpdateProductReturnDto, userType: UserType, userId: string) {
        try {
            // Check if return exists and user has access
            await this.findOne(id, userType, userId);

            const productReturn = await this.prisma.productReturn.update({
                where: { id },
                data: {
                    ...(updateDto.amount && { amount: updateDto.amount }),
                    ...(updateDto.description && { description: updateDto.description }),
                    ...(updateDto.reason && { reason: updateDto.reason }),
                    updatedAt: new Date()
                },
                include: {
                    customer: {
                        select: {
                            id: true,
                            customerId: true,
                            shopName: true,
                            phoneNumber: true
                        }
                    }
                }
            });

            return {
                success: true,
                message: 'Product return updated successfully',
                data: productReturn
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to update product return: ' + error.message);
        }
    }

    // Delete return
    async remove(id: string, userType: UserType, userId: string) {
        try {
            // Check if return exists and user has access
            await this.findOne(id, userType, userId);

            await this.prisma.productReturn.delete({
                where: { id }
            });

            return {
                success: true,
                message: 'Product return deleted successfully'
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to delete product return: ' + error.message);
        }
    }

    // Get return by returnId (unique identifier)
    async findByReturnId(returnId: string, userType: UserType, userId: string) {
        try {
            const whereClause: any = { returnId };

            // Apply access control
            if (userType === UserType.COMPANY_OWNER) {
                whereClause.customer = {
                    companies: {
                        some: {
                            company: {
                                companyOwners: {
                                    some: { id: userId }
                                }
                            }
                        }
                    }
                };
            } else if (userType === UserType.CUSTOMER) {
                whereClause.customerId = userId;
            }

            const productReturn = await this.prisma.productReturn.findFirst({
                where: whereClause,
                include: {
                    customer: {
                        select: {
                            id: true,
                            customerId: true,
                            shopName: true,
                            phoneNumber: true
                        }
                    },
                    processedBy: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            });

            return productReturn;
        } catch (error) {
            throw new BadRequestException('Failed to fetch product return: ' + error.message);
        }
    }

    // Get returns summary
    async getSummary(userType: UserType, userId: string): Promise<ProductReturnSummaryDto> {
        try {
            const whereClause: any = {};

            // Apply access control
            if (userType === UserType.COMPANY_OWNER) {
                whereClause.customer = {
                    companies: {
                        some: {
                            company: {
                                companyOwners: {
                                    some: { id: userId }
                                }
                            }
                        }
                    }
                };
            } else if (userType === UserType.CUSTOMER) {
                whereClause.customerId = userId;
            }

            const returns = await this.prisma.productReturn.findMany({
                where: whereClause,
                select: {
                    amount: true,
                    status: true,
                    returnDate: true
                }
            });

            const totalReturns = returns.length;
            const totalAmount = returns.reduce((sum, ret) => sum + Number(ret.amount), 0);
            const averageAmount = totalReturns > 0 ? totalAmount / totalReturns : 0;

            // Calculate approved amount (regardless of status for return deduction)
            const approvedAmount = returns.reduce((sum, ret) => sum + Number(ret.amount), 0);

            // Group by month
            const monthlyTotals = this.calculateMonthlyTotals(returns);

            // Group by status
            const byStatus = this.calculateByStatus(returns);

            return {
                totalReturns,
                totalAmount,
                pendingReturns: returns.filter(ret => ret.status === 'PENDING').length,
                approvedAmount,
                monthlyTotals,
                byStatus
            };
        } catch (error) {
            throw new BadRequestException('Failed to get returns summary: ' + error.message);
        }
    }

    // Helper method to validate customer access
    private async validateCustomerAccess(customerId: string, userType: UserType, userId: string) {
        const customer = await this.prisma.customer.findUnique({
            where: { id: customerId }
        });

        if (!customer) {
            throw new NotFoundException('Customer not found');
        }

        return customer;
    }

    // Helper method to calculate monthly totals
    private calculateMonthlyTotals(returns: any[]) {
        const monthlyMap = new Map();

        returns.forEach(ret => {
            const monthKey = ret.returnDate.toISOString().substring(0, 7); // YYYY-MM format
            if (!monthlyMap.has(monthKey)) {
                monthlyMap.set(monthKey, { amount: 0, count: 0 });
            }
            const existing = monthlyMap.get(monthKey);
            monthlyMap.set(monthKey, {
                amount: existing.amount + Number(ret.amount),
                count: existing.count + 1
            });
        });

        return Array.from(monthlyMap.entries()).map(([month, data]) => ({
            month,
            amount: data.amount,
            count: data.count
        }));
    }

    // Helper method to calculate by status
    private calculateByStatus(returns: any[]) {
        const statusMap: any = {};

        returns.forEach(ret => {
            if (!statusMap[ret.status]) {
                statusMap[ret.status] = { count: 0, amount: 0 };
            }
            statusMap[ret.status].count++;
            statusMap[ret.status].amount += Number(ret.amount);
        });

        return statusMap;
    }
}
