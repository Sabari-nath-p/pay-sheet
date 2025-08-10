import { Injectable, ConflictException, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCompanyDto, UpdateCompanyDto } from './dto/company.dto';

@Injectable()
export class CompanyService {
    constructor(private prisma: PrismaService) { }

    async create(createCompanyDto: CreateCompanyDto) {
        try {
            // Check if company with this companyId already exists
            const existingCompany = await this.prisma.company.findUnique({
                where: { companyId: createCompanyDto.companyId },
            });

            if (existingCompany) {
                throw new ConflictException(`Company with ID ${createCompanyDto.companyId} already exists`);
            }

            // Create company
            const company = await this.prisma.company.create({
                data: {
                    companyId: createCompanyDto.companyId,
                    name: createCompanyDto.name,
                    description: createCompanyDto.description,
                    address: createCompanyDto.address,
                    phone: createCompanyDto.phone,
                    email: createCompanyDto.email,
                    website: createCompanyDto.website,
                    bankName: createCompanyDto.bankName,
                    accountNumber: createCompanyDto.accountNumber,
                    routingNumber: createCompanyDto.routingNumber,
                    swiftCode: createCompanyDto.swiftCode,
                },
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    description: true,
                    address: true,
                    phone: true,
                    email: true,
                    website: true,
                    bankName: true,
                    accountNumber: true,
                    routingNumber: true,
                    swiftCode: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            return {
                success: true,
                message: 'Company created successfully',
                data: company,
            };
        } catch (error) {
            if (error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException('Failed to create company: ' + error.message);
        }
    }

    async findAll() {
        try {
            const companies = await this.prisma.company.findMany({
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    description: true,
                    address: true,
                    phone: true,
                    email: true,
                    website: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: {
                            companyOwners: true,
                            customerCompanies: true,
                            bills: true,
                            payments: true,
                        },
                    },
                },
                orderBy: {
                    createdAt: 'desc',
                },
            });

            return {
                success: true,
                message: 'Companies retrieved successfully',
                data: companies,
            };
        } catch (error) {
            throw new BadRequestException('Failed to retrieve companies: ' + error.message);
        }
    }

    async findOne(id: string) {
        try {
            const company = await this.prisma.company.findUnique({
                where: { id },
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    description: true,
                    address: true,
                    phone: true,
                    email: true,
                    website: true,
                    bankName: true,
                    accountNumber: true,
                    routingNumber: true,
                    swiftCode: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                    companyOwners: {
                        select: {
                            id: true,
                            name: true,
                            loginId: true,
                            isActive: true,
                        },
                    },
                    customerCompanies: {
                        include: {
                            customer: {
                                select: {
                                    id: true,
                                    customerId: true,
                                    shopName: true,
                                    phoneNumber: true,
                                    isActive: true,
                                },
                            },
                        },
                    },
                    _count: {
                        select: {
                            bills: true,
                            payments: true,
                            returns: true,
                        },
                    },
                },
            });

            if (!company) {
                throw new NotFoundException('Company not found');
            }

            return {
                success: true,
                message: 'Company retrieved successfully',
                data: company,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to retrieve company: ' + error.message);
        }
    }

    async findByCompanyId(companyId: string) {
        try {
            const company = await this.prisma.company.findUnique({
                where: { companyId },
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    description: true,
                    address: true,
                    phone: true,
                    email: true,
                    website: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            if (!company) {
                throw new NotFoundException('Company not found');
            }

            return {
                success: true,
                message: 'Company retrieved successfully',
                data: company,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to retrieve company: ' + error.message);
        }
    }

    async update(id: string, updateCompanyDto: UpdateCompanyDto) {
        try {
            const existingCompany = await this.prisma.company.findUnique({
                where: { id },
            });

            if (!existingCompany) {
                throw new NotFoundException('Company not found');
            }

            const company = await this.prisma.company.update({
                where: { id },
                data: updateCompanyDto,
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    description: true,
                    address: true,
                    phone: true,
                    email: true,
                    website: true,
                    bankName: true,
                    accountNumber: true,
                    routingNumber: true,
                    swiftCode: true,
                    isActive: true,
                    createdAt: true,
                    updatedAt: true,
                },
            });

            return {
                success: true,
                message: 'Company updated successfully',
                data: company,
            };
        } catch (error) {
            if (error instanceof NotFoundException || error instanceof ConflictException) {
                throw error;
            }
            throw new BadRequestException('Failed to update company: ' + error.message);
        }
    }

    async remove(id: string) {
        try {
            const existingCompany = await this.prisma.company.findUnique({
                where: { id },
            });

            if (!existingCompany) {
                throw new NotFoundException('Company not found');
            }

            // Deactivate company instead of deleting
            const company = await this.prisma.company.update({
                where: { id },
                data: { isActive: false },
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    isActive: true,
                },
            });

            return {
                success: true,
                message: 'Company deactivated successfully',
                data: company,
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to deactivate company: ' + error.message);
        }
    }

    async getCompanyStats(id: string) {
        try {
            const company = await this.prisma.company.findUnique({
                where: { id },
                select: {
                    id: true,
                    companyId: true,
                    name: true,
                    isActive: true,
                },
            });

            if (!company) {
                throw new NotFoundException('Company not found');
            }

            const stats = await this.prisma.company.findUnique({
                where: { id },
                select: {
                    _count: {
                        select: {
                            companyOwners: true,
                            customerCompanies: true,
                            bills: true,
                            payments: true,
                            returns: true,
                        },
                    },
                },
            });

            const totalRevenue = await this.prisma.payment.aggregate({
                where: {
                    companyId: id,
                    status: 'COMPLETED',
                },
                _sum: {
                    amount: true,
                },
            });

            const pendingBills = await this.prisma.bill.count({
                where: {
                    companyId: id,
                    status: 'PENDING',
                },
            });

            return {
                success: true,
                message: 'Company statistics retrieved successfully',
                data: {
                    company,
                    counts: stats?._count,
                    totalRevenue: totalRevenue._sum.amount || 0,
                    pendingBills,
                },
            };
        } catch (error) {
            if (error instanceof NotFoundException) {
                throw error;
            }
            throw new BadRequestException('Failed to retrieve company statistics: ' + error.message);
        }
    }
}
