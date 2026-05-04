# Story 12.1: Full Data Export (CSV & JSON)

Status: ready-for-dev

## Story

As a paid plan user,
I want to export my full consumption history, recipes, and product library,
So that I can take my data with me or analyze it in external tools.

## Acceptance Criteria

1. **Given** the user navigates to Settings → Data → Export, **When** they request an export, **Then** the system prepares a ZIP file containing: `consumption_logs.csv`, `recipes.json`, `products.json` (FR52)
2. **Given** the export is requested, **When** the ZIP is ready (async), **Then** a push notification fires with a download link valid for 48 hours
3. **Given** a free plan user accesses the export screen, **When** they view the option, **Then** they see the export feature with a paywall prompt to upgrade
4. **Given** the export file is downloaded, **When** the user opens `consumption_logs.csv`, **Then** it includes all logged entries with: date, product name, quantity_g, calories, protein_g, carbs_g, fat_g, source badge
5. **Given** the export job is enqueued, **When** the user checks the export screen, **Then** they see a progress indicator until the download link is available

## Tasks / Subtasks

- [ ] Task 1: `DataExportModule` with BullMQ job (AC: 1, 2, 5)
  - [ ] Create `DataExportModule` with `DataExportService`, `DataExportController`, `DataExportProcessor`
  - [ ] `POST /api/v1/export` — enqueues export job, returns `{ jobId }` immediately
  - [ ] Requires `PlanGuard` (paid plan only — return `402` for free users)
  - [ ] `DataExportProcessor` processes job: query all user data, generate CSV/JSON, create ZIP, upload to Supabase Storage

- [ ] Task 2: CSV generation (AC: 4)
  - [ ] Install `csv-stringify` in `apps/api`: `pnpm add csv-stringify`
  - [ ] `consumption_logs.csv` columns: `date,product_name,quantity_g,calories,protein_g,carbs_g,fat_g,source`
  - [ ] Query `consumption_logs JOIN biblioteca_produtos` — use `nutritional_snapshot` for historical accuracy (already denormalized)
  - [ ] `source` maps `DataSource` enum to human-readable: `'openfoodfacts' → 'OpenFoodFacts'`, `'ocr' → 'OCR'`, etc.

- [ ] Task 3: JSON generation (AC: 1)
  - [ ] `recipes.json`: array of `{ name, ingredients: [{ productName, quantity_g, macros }], total_macros, created_at }`
  - [ ] `products.json`: array of `{ name, ean, source, calories_per_100g, protein_g, carbs_g, fat_g, confidence }`

- [ ] Task 4: ZIP upload and signed URL (AC: 2)
  - [ ] Create ZIP in-memory using `archiver` package: `pnpm add archiver @types/archiver`
  - [ ] Upload ZIP to Supabase Storage bucket `exports/{userId}/{timestamp}.zip`
  - [ ] Generate signed URL with 48-hour expiry: `supabase.storage.from('exports').createSignedUrl(path, 172800)`
  - [ ] Store `{ signedUrl, expiresAt, jobId }` in `export_requests` table

- [ ] Task 5: Push notification and status endpoint (AC: 2, 5)
  - [ ] On job complete: call `NotificationsService.sendPushToUser(userId, { title: 'Export ready', body: 'Your data export is ready to download' })`
  - [ ] `GET /api/v1/export/:jobId/status` — returns `{ status: 'pending'|'ready'|'failed', downloadUrl?, expiresAt? }`

- [ ] Task 6: Mobile export screen (AC: 3, 5)
  - [ ] `Settings → Data → Export` screen
  - [ ] Free plan: show `PaywallPrompt` with "Export requires paid plan"
  - [ ] Paid plan: "Request Export" button → POST → show progress polling `GET /export/:jobId/status`
  - [ ] When ready: show "Download" button with expiry timestamp
  - [ ] Use `expo-sharing` or `expo-file-system` to download ZIP

- [ ] Task 7: Database migration (AC: 5)
  - [ ] `export_requests(id uuid PK, user_id uuid FK users, job_id text UNIQUE, status text DEFAULT 'pending', download_url text, expires_at timestamptz, created_at timestamptz)`

## Dev Notes

### ZIP Generation (in-memory)

```typescript
// apps/api/src/data-export/data-export.processor.ts
import archiver from 'archiver';
import { PassThrough } from 'stream';

async function buildZip(csvContent: string, recipesJson: string, productsJson: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const archive = archiver('zip', { zlib: { level: 9 } });
    const chunks: Buffer[] = [];
    const passThrough = new PassThrough();

    passThrough.on('data', chunk => chunks.push(chunk));
    passThrough.on('end', () => resolve(Buffer.concat(chunks)));
    passThrough.on('error', reject);

    archive.pipe(passThrough);
    archive.append(csvContent, { name: 'consumption_logs.csv' });
    archive.append(recipesJson, { name: 'recipes.json' });
    archive.append(productsJson, { name: 'products.json' });
    archive.finalize();
  });
}
```

### LGPD Compliance Note

This feature directly implements LGPD Art. 18 (right to data portability). The export must include ALL user data — no filtering or redaction. Data is the user's own data.

### Export Storage Bucket RLS

```sql
-- Storage bucket: exports
-- RLS: users can only download their own exports
-- Signed URL approach bypasses RLS check — ensure path always includes userId
-- Path format: exports/{userId}/{timestamp}.zip
```

### Polling Pattern (Mobile)

```typescript
// useExportStatus hook — polls every 5s while pending
const { data } = useQuery({
  queryKey: ['export-status', jobId],
  queryFn: () => api.get(`/export/${jobId}/status`),
  refetchInterval: (data) => data?.status === 'pending' ? 5000 : false,
  enabled: !!jobId,
});
```

### Source Tree

- `apps/api/src/data-export/data-export.module.ts` — NEW
- `apps/api/src/data-export/data-export.controller.ts` — NEW
- `apps/api/src/data-export/data-export.service.ts` — NEW
- `apps/api/src/data-export/data-export.processor.ts` — NEW (BullMQ)
- `apps/mobile/src/features/settings/screens/DataExportScreen.tsx` — NEW
- `supabase/migrations/XXX_export_requests.sql` — NEW
- `supabase/storage/exports` — NEW storage bucket (configure via Supabase dashboard)

### References

- [Source: epics.md#Epic12-Story12.1] FR52
- [Source: stories/5-2-stripe-pix-subscription.md] PlanGuard, plan_tier enforcement
- [Source: stories/5-1-push-notifications.md] NotificationsService.sendPushToUser
- [Source: stories/2-1-bullmq-job-infrastructure.md] BullMQ job pattern
- [Source: stories/1-8-lgpd-consent-privacy.md] LGPD Art. 18 data portability
- [Source: architecture.md#Storage] Supabase Storage signed URLs

## Dev Agent Record

### Agent Model Used

claude-sonnet-4-6

### Debug Log References

### Completion Notes List

### File List
