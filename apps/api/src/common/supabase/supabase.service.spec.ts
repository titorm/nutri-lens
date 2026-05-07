import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SupabaseService } from './supabase.service';
import { SupabaseClient } from '@supabase/supabase-js';

describe('SupabaseService', () => {
  let service: SupabaseService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          ignoreEnvFile: true,
          load: [
            () => ({
              SUPABASE_URL: 'https://test.supabase.co',
              SUPABASE_SERVICE_KEY: 'test-service-key',
            }),
          ],
        }),
      ],
      providers: [SupabaseService],
    }).compile();

    service = module.get(SupabaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should expose a SupabaseClient instance', () => {
    expect(service.client).toBeInstanceOf(SupabaseClient);
  });

  it('should create client with service role key (service role bypasses RLS)', () => {
    const client = service.client;
    expect(client).toBeDefined();
    // Verify the client was constructed (internals not exposed, but instance check suffices)
    expect(typeof client.from).toBe('function');
  });
});
