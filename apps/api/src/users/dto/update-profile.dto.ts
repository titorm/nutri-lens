import {
  IsBoolean,
  IsObject,
  IsOptional,
  ValidateNested,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { Type } from 'class-transformer';

export class MacroVisibilityDto {
  @IsBoolean()
  @IsOptional()
  calories?: boolean;

  @IsBoolean()
  @IsOptional()
  protein?: boolean;

  @IsBoolean()
  @IsOptional()
  carbs?: boolean;

  @IsBoolean()
  @IsOptional()
  fat?: boolean;

  @IsBoolean()
  @IsOptional()
  sodium?: boolean;

  @IsBoolean()
  @IsOptional()
  fiber?: boolean;
}

@ValidatorConstraint({ name: 'atLeastOneMacroEnabled', async: false })
class AtLeastOneMacroEnabled implements ValidatorConstraintInterface {
  validate(value: MacroVisibilityDto | undefined): boolean {
    if (!value) return true;
    const fields: (keyof MacroVisibilityDto)[] = ['calories', 'protein', 'carbs', 'fat', 'sodium', 'fiber'];
    return fields.some(f => value[f] === true);
  }

  defaultMessage(): string {
    return 'At least one macro must be enabled';
  }
}

export class UpdateProfileDto {
  @IsBoolean()
  @IsOptional()
  biometricEnabled?: boolean;

  @IsObject()
  @IsOptional()
  @ValidateNested()
  @Validate(AtLeastOneMacroEnabled)
  @Type(() => MacroVisibilityDto)
  macroVisibility?: MacroVisibilityDto;
}
