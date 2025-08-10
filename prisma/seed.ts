import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // Create SuperAdmin user
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const superAdmin = await prisma.superAdmin.upsert({
        where: { email: 'superadmin@paysheet.com' },
        update: {},
        create: {
            name: 'Super Admin',
            email: 'superadmin@paysheet.com',
            password: hashedPassword,
        },
    });

    // Create sample companies
    const company1 = await prisma.company.upsert({
        where: { companyId: 'COMP001' },
        update: {},
        create: {
            companyId: 'COMP001',
            name: 'Tech Solutions Ltd',
            description: 'Software development company',
            address: '123 Tech Street, Silicon Valley',
            phone: '+1-555-0123',
            email: 'info@techsolutions.com',
            website: 'https://techsolutions.com',
            bankName: 'First National Bank',
            accountNumber: '1234567890',
            routingNumber: '987654321',
        },
    });

    const company2 = await prisma.company.upsert({
        where: { companyId: 'COMP002' },
        update: {},
        create: {
            companyId: 'COMP002',
            name: 'Retail Masters Inc',
            description: 'Retail and e-commerce solutions',
            address: '456 Commerce Ave, Business District',
            phone: '+1-555-0456',
            email: 'contact@retailmasters.com',
            website: 'https://retailmasters.com',
            bankName: 'Commerce Bank',
            accountNumber: '0987654321',
            routingNumber: '123456789',
        },
    });

    // Create company owners
    const companyOwner1 = await prisma.companyOwner.upsert({
        where: { loginId: 'techowner001' },
        update: {},
        create: {
            name: 'John Tech Owner',
            loginId: 'techowner001',
            password: hashedPassword,
            companyId: company1.id,
        },
    });

    const companyOwner2 = await prisma.companyOwner.upsert({
        where: { loginId: 'retailowner001' },
        update: {},
        create: {
            name: 'Jane Retail Owner',
            loginId: 'retailowner001',
            password: hashedPassword,
            companyId: company2.id,
        },
    });

    // Create sample customers
    const customer1 = await prisma.customer.upsert({
        where: { customerId: 'CUST001' },
        update: {},
        create: {
            customerId: 'CUST001',
            phoneNumber: '+1-555-1001',
            password: hashedPassword,
            shopName: 'Quick Mart Store',
            vat: 'VAT123456789',
            description: 'Convenience store chain',
        },
    });

    const customer2 = await prisma.customer.upsert({
        where: { customerId: 'CUST002' },
        update: {},
        create: {
            customerId: 'CUST002',
            phoneNumber: '+1-555-1002',
            password: hashedPassword,
            shopName: 'Fashion Boutique',
            vat: 'VAT987654321',
            description: 'High-end fashion retail',
        },
    });

    // Link customers to companies
    await prisma.customerCompany.upsert({
        where: {
            customerId_companyId: {
                customerId: customer1.id,
                companyId: company1.id,
            },
        },
        update: {},
        create: {
            customerId: customer1.id,
            companyId: company1.id,
        },
    });

    await prisma.customerCompany.upsert({
        where: {
            customerId_companyId: {
                customerId: customer1.id,
                companyId: company2.id,
            },
        },
        update: {},
        create: {
            customerId: customer1.id,
            companyId: company2.id,
        },
    });

    await prisma.customerCompany.upsert({
        where: {
            customerId_companyId: {
                customerId: customer2.id,
                companyId: company2.id,
            },
        },
        update: {},
        create: {
            customerId: customer2.id,
            companyId: company2.id,
        },
    });

    console.log('Database seeded successfully!');
    console.log('Created accounts:');
    console.log('- SuperAdmin: superadmin@paysheet.com / admin123');
    console.log('- Company Owner 1: techowner001 / admin123 (Tech Solutions Ltd)');
    console.log('- Company Owner 2: retailowner001 / admin123 (Retail Masters Inc)');
    console.log('- Customer 1: CUST001 / admin123 (Quick Mart Store - linked to both companies)');
    console.log('- Customer 2: CUST002 / admin123 (Fashion Boutique - linked to Retail Masters)');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
