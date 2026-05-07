export type ReceiptStatus = 'pending' | 'processing' | 'done' | 'failed';

export interface ReceiptImport {
  id: string;
  userId: string;
  nfceUrl: string;
  status: ReceiptStatus;
  createdAt: string;
  processedAt?: string;
  errorMessage?: string;
}
