import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto, UpdateCustomerDto } from './dto/customer.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomerService {
    constructor(private prisma: PrismaService) { }

    async create(createCustomerDto: CreateCustomerDto) {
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

            return {
                success: true,
                message: 'Customer created successfully',
                data: customer,
            };
        } catch (error) {
            if (error instanceof ConflictException) {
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

    async getCustomerAnalytics(customerId: string) {
        try {
            // Get total bills count
            const totalBills = await this.prisma.bill.count({
                where: { customerId }
            });

            // Get total payments count and amount
            const payments = await this.prisma.payment.findMany({
                where: { customerId },
                select: { amount: true }
            });
            const totalPayments = payments.length;
            const totalPaymentAmount = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);

            // Get pending payment amount (bills - payments)
            const bills = await this.prisma.bill.findMany({
                where: { customerId },
                select: { amount: true }
            });
            const totalBillAmount = bills.reduce((sum, bill) => sum + Number(bill.amount), 0);
            const pendingPayment = totalBillAmount - totalPaymentAmount;

            // Get total returns count
            const totalReturns = await this.prisma.productReturn.count({
                where: { customerId }
            });

            return {
                totalBills,
                totalPayments,
                totalPaymentAmount,
                pendingPayment,
                totalReturns,
                customerId
            };
        } catch (error) {
            throw new BadRequestException('Failed to get customer analytics: ' + error.message);
        }
    }
}
