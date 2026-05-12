import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { ReceiptsModule } from './receipts/receipts.module';
import { OcrModule } from './ocr/ocr.module';
import { ProductsModule } from './products/products.module';
import { ConsumptionModule } from './consumption/consumption.module';
import { RecipesModule } from './recipes/recipes.module';
import { UsersModule } from './users/users.module';
import { SupabaseService } from './common/supabase/supabase.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    HealthModule,
    AuthModule,
    ReceiptsModule,
    OcrModule,
    ProductsModule,
    ConsumptionModule,
    RecipesModule,
    UsersModule,
  ],
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class AppModule {}
