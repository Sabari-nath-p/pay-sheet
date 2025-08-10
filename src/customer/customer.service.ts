import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/customer.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomerService {
    constructor(private prisma: PrismaService) { }

    /**
     * Creates a new customer
     * - For company owners: Automatically links the customer to their company using JWT token
     * - For super admins: Creates customer without company association (can link later using linkToCompany)
     */
    async create(createCustomerDto: CreateCustomerDto, user: any) {
        try {
            // Check if customer with this customerId already exists
            const existingCustomer = await this.prisma.customer.findUnique({
                where: { customerId: createCustomerDto.customerId },
            });

            if (existingCustomer) {
                throw new ConflictException(`Customer with ID ${createCustomerDto.customerId} already exists`);
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(createCustomerDto.password, 10);

            // For company owners, get their company ID from JWT token
            // For super admins, they need to specify the company ID separately
            let companyId: string | null = null;
            
            if (user.userType === 'companyowner') {
                companyId = user.companyId;
                
                // Verify the company exists
                const company = await this.prisma.company.findUnique({
                    where: { id: companyId },
                });
                
                if (!company) {
                    throw new BadRequestException('Company not found');
                }
            }

            // Create customer
            const customer = await this.prisma.customer.create({
                data: {
                    customerId: createCustomerDto.customerId,
                    phoneNumber: createCustomerDto.phoneNumber,
                    password: hashedPassword,
                    shopName: createCustomerDto.shopName,
                    vat: createCustomerDto.vat,
                    description: createCustomerDto.description,
                },
                select: {
                    id: true,
                    customerId: true,
                    phoneNumber: true,
                    shopName: true,
                    vat: true,
                    description: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            // Link customer to company if company owner created the customer
            if (companyId) {
                await this.prisma.customerCompany.create({
                    data: {
                        customerId: customer.id,
                        companyId: companyId,
                    },
                });
            }

            return {
                success: true,
                message: 'Customer created successfully',
                data: {
                    ...customer,
                    companyId: companyId, // Include company ID in response for reference
                },
            };
        } catch (error) {
            if (error instanceof ConflictException || error instanceof BadRequestException) {
                throw error;
            }
            throw new BadRequestException('Failed to create customer: ' + error.message);
        }
    }

    async findAll() {
        try {
            const customers = await this.prisma.customer.findMany({
                select: {
                    id: true,
                    customerId: true,
                    phoneNumber: true,
                    shopName: true,
                    vat: true,
                    description: true,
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
                message: 'Customers retrieved successfully',
                data: customers,
            };
        } catch (error) {
            throw new BadRequestException('Failed to retrieve customers: ' + error.message);
        }
    }

    async findOne(id: string) {
        try {
            const customer = await this.prisma.customer.findUnique({
                where: { id },
                select: {
                    id: true,
                    customerId: true,
                    phoneNumber: true,
                    shopName: true,
                    vat: true,
                    description: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    companies: {
                        include: {
                            company: {
                                select: {
                                    id: true,
                                    name: true,
                                    companyId: true,
                                },
                            },
                        },
                    },
                },
            });

            if (!customer) {
                throw new NotFoundException('Customer not found');
            }

            return {
                success: true,
                message: 'Customer retrieved successfully',
                data: customer,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to retrieve customer: ' + error.message);
        }
    }

    async update(id: string, updateCustomerDto: UpdateCustomerDto) {
        try {
            const existingCustomer = await this.prisma.customer.findUnique({
                where: { id },
            });

            if (!existingCustomer) {
                throw new NotFoundException('Customer not found');
            }

            // If password is being updated, hash it
            const updateData: any = { ...updateCustomerDto };

            const customer = await this.prisma.customer.update({
                where: { id },
                data: updateData,
                select: {
                    id: true,
                    customerId: true,
                    phoneNumber: true,
                    shopName: true,
                    vat: true,
                    description: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            return {
                success: true,
                message: 'Customer updated successfully',
                data: customer,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to update customer: ' + error.message);
        }
    }

    async remove(id: string) {
        try {
            const existingCustomer = await this.prisma.customer.findUnique({
                where: { id },
            });

            if (!existingCustomer) {
                throw new NotFoundException('Customer not found');
            }

            // Deactivate customer instead of deleting
            const customer = await this.prisma.customer.update({
                where: { id },
                data: { isActive: false },
                select: {
                    id: true,
                    customerId: true,
                    shopName: true,
                    isActive: true,
                },
            });

            return {
                success: true,
                message: 'Customer deactivated successfully',
                data: customer,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to deactivate customer: ' + error.message);
        }
    }

    async linkToCompany(customerId: string, companyId: string) {
        try {
            // Check if customer exists
            const customer = await this.prisma.customer.findUnique({
                where: { id: customerId },
            });

            if (!customer) {
                throw new NotFoundException('Customer not found');
            }

            // Check if company exists
            const company = await this.prisma.company.findUnique({
                where: { id: companyId },
            });

            if (!company) {
                throw new NotFoundException('Company not found');
            }

            // Check if link already exists
            const existingLink = await this.prisma.customerCompany.findFirst({
                where: {
                    customerId,
                    companyId,
                },
            });

            if (existingLink) {
                throw new ConflictException('Customer is already linked to this company');
            }

            // Create the link
            const customerCompany = await this.prisma.customerCompany.create({
                data: {
                    customerId,
                    companyId,
                },
                include: {
                    customer: {
                        select: {
                            customerId: true,
                            shopName: true,
                        },
                    },
                    company: {
                        select: {
                            companyId: true,
                            name: true,
                        },
                    },
                },
            });

            return {
                success: true,
                message: 'Customer linked to company successfully',
                data: customerCompany,
            };
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException('Failed to link customer to company: ' + error.message);
        }
    }

    /**
     * Get comprehensive analytics for a customer
     * Returns detailed information about bills, payments, returns, and calculated totals
     */
    async getCustomerAnalytics(customerId: string) {
        try {
            // Get total bills count and amount
            const bills = await this.prisma.bill.findMany({
                where: { customerId },
                select: { amount: true }
            });
            const totalBills = bills.length;
            const totalBillAmount = bills.reduce((sum, bill) => sum + Number(bill.amount), 0);

            // Get total payments count and amount
            const payments = await this.prisma.payment.findMany({
                where: { customerId },
                select: { amount: true }
            });
            const totalPayments = payments.length;
            const totalPaymentAmount = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

            // Get total returns count and amount
            const returns = await this.prisma.productReturn.findMany({
                where: { customerId },
                select: { amount: true }
            });
            const totalReturns = returns.length;
            const totalReturnAmount = returns.reduce((sum, returnItem) => sum + Number(returnItem.amount), 0);

            // Calculate pending payment amount (outstanding bills minus payments made)
            const pendingPayment = totalBillAmount - totalPaymentAmount;

            // Calculate net amount (total bills minus payments and returns)
            // This represents the actual outstanding amount after accounting for returns
            const netAmount = totalBillAmount - totalPaymentAmount - totalReturnAmount;

            return {
                totalBills,
                totalBillAmount,
                totalPayments,
                totalPaymentAmount,
                totalReturns,
                totalReturnAmount,
                pendingPayment,
                netAmount,
                customerId
            };
        } catch (error) {
            throw new BadRequestException('Failed to get customer analytics: ' + error.message);
        }
    }
}
