import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { SuperAdminModule } from './super-admin/super-admin.module';
import { CompanyModule } from './company/company.module';
import { CompanyOwnerModule } from './company-owner/company-owner.module';
import { CustomerModule } from './customer/customer.module';
import { BillModule } from './bill/bill.module';
import { PaymentModule } from './payment/payment.module';
import { ProductReturnModule } from './product-return/product-return.module';
import { AnalyticsModule } from './analytics/analytics.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        PrismaModule,
        AuthModule,
        SuperAdminModule,
        CompanyModule,
        CompanyOwnerModule,
        CustomerModule,
        BillModule,
        PaymentModule,
        ProductReturnModule,
        AnalyticsModule,
    ],
})
export class AppModule { }
