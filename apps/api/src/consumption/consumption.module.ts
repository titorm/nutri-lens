import { Module } from '@nestjs/common';
import { ConsumptionController } from './consumption.controller';
import { ConsumptionService } from './consumption.service';
import { ConsumptionRepository } from './consumption.repository';

@Module({
  controllers: [ConsumptionController],
  providers: [ConsumptionService, ConsumptionRepository],
})
export class ConsumptionModule {}
