import { IsIn, IsNotEmpty, IsString } from 'class-validator';

const VALID_CONSENT_VERSIONS = ['v1.0-2026'] as const;

export class RecordConsentDto {
  @IsString()
  @IsNotEmpty()
  @IsIn(VALID_CONSENT_VERSIONS)
  consentVersion!: string;
}
