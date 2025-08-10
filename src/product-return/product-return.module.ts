import { Module } from '@nestjs/common';
import { ProductReturnService } from './product-return.service';
import { ProductReturnController } from './product-return.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
    imports: [PrismaModule],
    controllers: [ProductReturnController],
    providers: [ProductReturnService],
    exports: [ProductReturnService],
})
export class ProductReturnModule { }
