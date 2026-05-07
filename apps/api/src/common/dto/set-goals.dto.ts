import { IsNumber, IsOptional, Min, IsISO8601 } from 'class-validator';

export class SetGoalsDto {
  @IsNumber()
  @Min(0)
  dailyCalories!: number;

  @IsNumber()
  @Min(0)
  dailyProteinG!: number;

  @IsNumber()
  @Min(0)
  dailyCarbsG!: number;

  @IsNumber()
  @Min(0)
  dailyFatG!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  dailySodiumMg?: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  dailyFiberG?: number;

  @IsISO8601()
  activeFrom!: string;
}
