import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateProfileDto {
  @IsBoolean()
  @IsOptional()
  biometricEnabled?: boolean;
}
