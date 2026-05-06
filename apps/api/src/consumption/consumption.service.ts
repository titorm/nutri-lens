import { Injectable } from '@nestjs/common';
import { ConsumptionRepository } from './consumption.repository';

@Injectable()
export class ConsumptionService {
  constructor(private readonly consumptionRepository: ConsumptionRepository) {}
}
