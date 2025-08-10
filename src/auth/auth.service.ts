import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { SuperAdminLoginDto, CompanyOwnerLoginDto, CustomerLoginDto, UnifiedLoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtService: JwtService,
    ) { }

    // SuperAdmin login with email
    async loginSuperAdmin(loginDto: SuperAdminLoginDto) {
        const superAdmin = await this.prisma.superAdmin.findUnique({
            where: { email: loginDto.email },
        });

        if (!superAdmin || !superAdmin.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(loginDto.password, superAdmin.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = {
            sub: superAdmin.id,
            userType: 'superadmin',
            email: superAdmin.email,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: superAdmin.id,
                userType: 'superadmin' as const,
                name: superAdmin.name,
                email: superAdmin.email,
            },
        };
    }

    // Company Owner login with loginId
    async loginCompanyOwner(loginDto: CompanyOwnerLoginDto) {
        const companyOwner = await this.prisma.companyOwner.findUnique({
            where: { loginId: loginDto.loginId },
            include: { company: true },
        });

        if (!companyOwner || !companyOwner.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(loginDto.password, companyOwner.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = {
            sub: companyOwner.id,
            userType: 'companyowner',
            loginId: companyOwner.loginId,
            companyId: companyOwner.companyId,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: companyOwner.id,
                userType: 'companyowner' as const,
                name: companyOwner.name,
                loginId: companyOwner.loginId,
                companyId: companyOwner.companyId,
            },
        };
    }

    // Customer login with customerId
    async loginCustomer(loginDto: CustomerLoginDto) {
        const customer = await this.prisma.customer.findUnique({
            where: { customerId: loginDto.customerId },
            include: {
                companies: {
                    include: { company: true },
                },
            },
        });

        if (!customer || !customer.isActive) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const isPasswordValid = await bcrypt.compare(loginDto.password, customer.password);
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }

        const payload = {
            sub: customer.id,
            userType: 'customer',
            customerId: customer.customerId,
        };

        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: customer.id,
                userType: 'customer' as const,
                customerId: customer.customerId,
                shopName: customer.shopName,
                companies: customer.companies.map(cc => ({
                    id: cc.company.id,
                    name: cc.company.name,
                    companyId: cc.company.companyId,
                })),
            },
        };
    }

    // Unified login method that automatically detects user type
    async unifiedLogin(loginDto: UnifiedLoginDto) {
        const { identifier, password } = loginDto;

        // Auto-detect user type based on identifier format
        // If identifier contains @ symbol, it's likely a superadmin email
        if (identifier.includes('@')) {
            try {
                return await this.loginSuperAdmin({
                    email: identifier,
                    password: password
                });
            } catch (error) {
                // If superadmin login fails, continue to try other types
            }
        }

        // Try customer login first (check if customer exists with this customerId)
        try {
            const customer = await this.prisma.customer.findUnique({
                where: { customerId: identifier },
            });

            if (customer) {
                return await this.loginCustomer({
                    customerId: identifier,
                    password: password
                });
            }
        } catch (error) {
            // Continue to company owner if customer login fails
        }

        // Try company owner login
        try {
            const companyOwner = await this.prisma.companyOwner.findUnique({
                where: { loginId: identifier },
            });

            if (companyOwner) {
                return await this.loginCompanyOwner({
                    loginId: identifier,
                    password: password
                });
            }
        } catch (error) {
            // Continue to final fallback
        }

        // If no email @ symbol was found and above checks failed, try superadmin as fallback
        if (!identifier.includes('@')) {
            try {
                return await this.loginSuperAdmin({
                    email: identifier,
                    password: password
                });
            } catch (error) {
                // Final fallback failed
            }
        }

        // If all attempts fail, throw unauthorized
        throw new UnauthorizedException('Invalid credentials or user not found');
    }

    async getProfile(userId: string, userType: 'superadmin' | 'companyowner' | 'customer') {
        switch (userType) {
            case 'superadmin':
                return await this.prisma.superAdmin.findUnique({
                    where: { id: userId },
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        isActive: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                });
            case 'companyowner':
                return await this.prisma.companyOwner.findUnique({
                    where: { id: userId },
                    select: {
                        id: true,
                        name: true,
                        loginId: true,
                        companyId: true,
                        company: {
                            select: {
                                id: true,
                                companyId: true,  // User-inputted company ID
                                name: true,
                                description: true,
                            },
                        },
                        isActive: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                });
            case 'customer':
                return await this.prisma.customer.findUnique({
                    where: { id: userId },
                    select: {
                        id: true,
                        customerId: true,
                        shopName: true,
                        phoneNumber: true,
                        vat: true,
                        description: true,
                        isActive: true,
                        createdAt: true,
                        updatedAt: true,
                    },
                });
            default:
                throw new UnauthorizedException('Invalid user type');
        }
    }

    async bootstrapSuperAdmin() {
        // Check if a superadmin already exists
        const existingSuperAdmin = await this.prisma.superAdmin.findFirst();
        if (existingSuperAdmin) {
            throw new BadRequestException('SuperAdmin already exists');
        }

        // Create default superadmin
        const hashedPassword = await bcrypt.hash('admin123', 10);
        const superAdmin = await this.prisma.superAdmin.create({
            data: {
                name: 'Admin',
                email: 'admin@paysheet.com',
                password: hashedPassword,
                isActive: true,
            },
        });

        return {
            message: 'SuperAdmin created successfully',
            user: {
                id: superAdmin.id,
                name: superAdmin.name,
                email: superAdmin.email,
                isActive: superAdmin.isActive,
            },
            credentials: {
                email: 'admin@paysheet.com',
                password: 'admin123',
            },
        };
    }
}
