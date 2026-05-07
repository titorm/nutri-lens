import { IsString, IsOptional, IsNumber, IsPositive, IsEnum, IsObject, ValidateNested, IsISO8601, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class NutritionalSnapshotDto {
  @IsNumber()
  @Min(0)
  calories!: number;

  @IsNumber()
  @Min(0)
  proteinG!: number;

  @IsNumber()
  @Min(0)
  carbsG!: number;

  @IsNumber()
  @Min(0)
  fatG!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  sodiumMg?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  fiberG?: number;

  @IsNumber()
  @IsPositive()
  servingSizeG!: number;

  @IsEnum(['openfoodfacts', 'ocr_auto', 'manual', 'estimate'])
  source!: 'openfoodfacts' | 'ocr_auto' | 'manual' | 'estimate';
}

export class LogConsumptionDto {
  @IsString()
  @IsOptional()
  productId?: string;

  @IsString()
  @IsOptional()
  genericFood?: string;

  @IsNumber()
  @IsPositive()
  quantityG!: number;

  @IsObject()
  @ValidateNested()
  @Type(() => NutritionalSnapshotDto)
  nutritionalSnapshot!: NutritionalSnapshotDto;

  @IsEnum(['breakfast', 'lunch', 'dinner', 'snack'])
  @IsOptional()
  mealType?: 'breakfast' | 'lunch' | 'dinner' | 'snack';

  @IsISO8601()
  @IsOptional()
  loggedAt?: string;
}
