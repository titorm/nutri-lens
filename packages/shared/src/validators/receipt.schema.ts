import { z } from 'zod';

export const ImportReceiptSchema = z.object({
  nfceUrl: z.string().url(),
});

export type ImportReceiptInput = z.infer<typeof ImportReceiptSchema>;
