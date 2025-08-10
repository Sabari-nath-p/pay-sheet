import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateSuperAdminDto, UpdateSuperAdminDto } from './dto/super-admin.dto';

@Injectable()
export class SuperAdminService {
    constructor(private prisma: PrismaService) { }

    async create(createSuperAdminDto: CreateSuperAdminDto) {
        // Check if super admin with email already exists
        const existingSuperAdmin = await this.prisma.superAdmin.findUnique({
            where: { email: createSuperAdminDto.email },
        });

        if (existingSuperAdmin) {
            throw new ConflictException('SuperAdmin with this email already exists');
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(createSuperAdminDto.password, 10);

        // Create super admin
        const superAdmin = await this.prisma.superAdmin.create({
            data: {
                ...createSuperAdminDto,
                password: hashedPassword,
            },
            select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        return superAdmin;
    }

    async findAll() {
        return this.prisma.superAdmin.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    async findOne(id: string) {
        const superAdmin = await this.prisma.superAdmin.findUnique({
            where: { id },
            select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });

        if (!superAdmin) {
            throw new NotFoundException('SuperAdmin not found');
        }

        return superAdmin;
    }

    async findByEmail(email: string) {
        return this.prisma.superAdmin.findUnique({
            where: { email },
        });
    }

    async update(id: string, updateSuperAdminDto: UpdateSuperAdminDto) {
        const superAdmin = await this.prisma.superAdmin.findUnique({
            where: { id },
        });

        if (!superAdmin) {
            throw new NotFoundException('SuperAdmin not found');
        }

        return this.prisma.superAdmin.update({
            where: { id },
            data: updateSuperAdminDto,
            select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
                createdAt: true,
                updatedAt: true,
            },
        });
    }

    async remove(id: string) {
        const superAdmin = await this.prisma.superAdmin.findUnique({
            where: { id },
        });

        if (!superAdmin) {
            throw new NotFoundException('SuperAdmin not found');
        }

        return this.prisma.superAdmin.update({
            where: { id },
            data: { isActive: false },
            select: {
                id: true,
                name: true,
                email: true,
                isActive: true,
                updatedAt: true,
            },
        });
    }
}
