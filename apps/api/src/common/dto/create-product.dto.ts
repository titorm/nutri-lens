import { IsString, IsOptional, IsNotEmpty, IsObject, ValidateNested, IsNumber, IsPositive, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class NutritionalTableDto {
  @IsEnum(['openfoodfacts', 'ocr_auto', 'manual', 'estimate'])
  source!: 'openfoodfacts' | 'ocr_auto' | 'manual' | 'estimate';

  @IsNumber()
  @IsPositive()
  servingSizeG!: number;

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
}

export class CreateProductDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  ean?: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  brand?: string;

  @IsString()
  @IsOptional()
  @IsNotEmpty()
  category?: string;

  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Type(() => NutritionalTableDto)
  nutritionalTable?: NutritionalTableDto;
}
