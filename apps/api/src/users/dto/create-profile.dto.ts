import {
  IsIn,
  IsInt,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GoalsDto {
  @IsInt()
  @IsPositive()
  dailyCalories!: number;

  @IsInt()
  @IsPositive()
  dailyProteinG!: number;

  @IsInt()
  @IsPositive()
  dailyCarbsG!: number;

  @IsInt()
  @IsPositive()
  dailyFatG!: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  dailySodiumMg?: number;

  @IsOptional()
  @IsInt()
  @IsPositive()
  dailyFiberG?: number;
}

const OBJECTIVES = ['lose_weight', 'maintain', 'gain_muscle', 'athletic_performance'] as const;
export type ObjectiveValue = (typeof OBJECTIVES)[number];

export class CreateProfileDto {
  @IsInt()
  @Min(10)
  @Max(500)
  weightKg!: number;

  @IsInt()
  @Min(50)
  @Max(300)
  heightCm!: number;

  @IsString()
  @IsIn(['M', 'F'])
  biologicalSex!: 'M' | 'F';

  @IsInt()
  @Min(1900)
  @Max(new Date().getFullYear())
  birthYear!: number;

  @IsString()
  @IsIn(OBJECTIVES)
  objective!: ObjectiveValue;

  @ValidateNested()
  @Type(() => GoalsDto)
  goals!: GoalsDto;
}
