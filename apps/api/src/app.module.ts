import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AuthModule } from './auth/auth.module';
import { ReceiptsModule } from './receipts/receipts.module';
import { OcrModule } from './ocr/ocr.module';
import { ProductsModule } from './products/products.module';
import { ConsumptionModule } from './consumption/consumption.module';
import { RecipesModule } from './recipes/recipes.module';

@Module({
  imports: [
    AuthModule,
    ReceiptsModule,
    OcrModule,
    ProductsModule,
    ConsumptionModule,
    RecipesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
