import { IsUrl } from 'class-validator';

export class ImportReceiptDto {
  @IsUrl()
  nfceUrl!: string;
}
