import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { SupabaseService } from '../common/supabase/supabase.service';
import { ConflictException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import type { CreateProfileDto } from './dto/create-profile.dto';
import { ConfigService } from '@nestjs/config';

const mockRpc = jest.fn();
const mockFrom = jest.fn();
const mockUpdate = jest.fn();
const mockEq = jest.fn();
const mockIs = jest.fn();
const mockSelect = jest.fn();
const mockSingle = jest.fn();

const mockSupabase = {
  client: {
    rpc: mockRpc,
    from: mockFrom,
    auth: {
      admin: {
        deleteUser: jest.fn(),
      },
    },
  },
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();

    // Default chain: from().update().eq().is().select() → { data: [{ id: 'user-id' }], error: null }
    mockSelect.mockResolvedValue({ data: [{ id: 'user-id' }], error: null });
    mockIs.mockReturnValue({ select: mockSelect });
    mockEq.mockReturnValue({ is: mockIs });
    mockUpdate.mockReturnValue({ eq: mockEq });
    // from() returns different chains based on context; default is update chain
    mockFrom.mockReturnValue({ update: mockUpdate, select: mockSelect });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: SupabaseService, useValue: mockSupabase },
        { provide: ConfigService, useValue: { get: jest.fn().mockReturnValue('service-role-key') } },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  const dto: CreateProfileDto = {
    weightKg: 80,
    heightCm: 180,
    biologicalSex: 'M',
    birthYear: 1990,
    objective: 'maintain',
    goals: {
      dailyCalories: 2759,
      dailyProteinG: 128,
      dailyCarbsG: 382,
      dailyFatG: 80,
    },
  };

  it('calls RPC with correct params and returns profileId and goalsId', async () => {
    mockRpc.mockResolvedValue({
      data: { profileId: 'profile-uuid', goalsId: 'goals-uuid' },
      error: null,
    });

    const result = await service.createProfile('user-id', dto);

    expect(mockRpc).toHaveBeenCalledWith('create_user_profile', expect.objectContaining({
      p_user_id: 'user-id',
      p_weight_kg: 80,
      p_height_cm: 180,
      p_biological_sex: 'M',
      p_birth_year: 1990,
      p_objective: 'maintain',
      p_is_minor: false,
      p_daily_calories: 2759,
      p_daily_protein_g: 128,
      p_daily_carbs_g: 382,
      p_daily_fat_g: 80,
    }));
    expect(result).toEqual({ profileId: 'profile-uuid', goalsId: 'goals-uuid' });
  });

  it('throws ConflictException when RPC returns 23505 error', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { code: '23505', message: 'duplicate' } });

    await expect(service.createProfile('user-id', dto)).rejects.toThrow(ConflictException);
  });

  it('throws InternalServerErrorException on generic RPC error', async () => {
    mockRpc.mockResolvedValue({ data: null, error: { code: 'PGRST999', message: 'db error' } });

    await expect(service.createProfile('user-id', dto)).rejects.toThrow(InternalServerErrorException);
  });

  it('throws InternalServerErrorException when RPC returns incomplete data', async () => {
    mockRpc.mockResolvedValue({ data: { profileId: 'profile-uuid', goalsId: '' }, error: null });

    await expect(service.createProfile('user-id', dto)).rejects.toThrow(InternalServerErrorException);
  });

  it('sets p_is_minor=true when user is under 18', async () => {
    const currentYear = new Date().getFullYear();
    const minorDto: CreateProfileDto = { ...dto, birthYear: currentYear - 15 };

    mockRpc.mockResolvedValue({
      data: { profileId: 'profile-uuid', goalsId: 'goals-uuid' },
      error: null,
    });

    await service.createProfile('user-id', minorDto);

    expect(mockRpc).toHaveBeenCalledWith('create_user_profile', expect.objectContaining({
      p_is_minor: true,
    }));
  });

  it('passes optional sodium and fiber when provided', async () => {
    const dtoWithOptional: CreateProfileDto = {
      ...dto,
      goals: { ...dto.goals, dailySodiumMg: 2300, dailyFiberG: 30 },
    };

    mockRpc.mockResolvedValue({
      data: { profileId: 'profile-uuid', goalsId: 'goals-uuid' },
      error: null,
    });

    await service.createProfile('user-id', dtoWithOptional);

    expect(mockRpc).toHaveBeenCalledWith('create_user_profile', expect.objectContaining({
      p_daily_sodium_mg: 2300,
      p_daily_fiber_g: 30,
    }));
  });

  describe('recordConsent', () => {
    it('updates consent_granted_at and consent_version only when not previously set', async () => {
      await service.recordConsent('user-id', 'v1.0-2026');

      expect(mockFrom).toHaveBeenCalledWith('user_profiles');
      expect(mockUpdate).toHaveBeenCalledWith(
        expect.objectContaining({ consent_version: 'v1.0-2026' }),
      );
      expect(mockEq).toHaveBeenCalledWith('id', 'user-id');
      expect(mockIs).toHaveBeenCalledWith('consent_granted_at', null);
    });

    it('returns ok when consent was already recorded (idempotent)', async () => {
      // update returns 0 rows (consent_granted_at already set) — re-query finds existing profile
      mockSelect.mockResolvedValueOnce({ data: [], error: null });
      // Second from() call for re-query: from().select().eq().single()
      mockSingle.mockResolvedValue({ data: { id: 'user-id', consent_granted_at: '2026-05-11' }, error: null });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom
        .mockReturnValueOnce({ update: mockUpdate })
        .mockReturnValueOnce({ select: mockSelect2 });

      const result = await service.recordConsent('user-id', 'v1.0-2026');
      expect(result).toEqual({ ok: true });
    });

    it('throws NotFoundException when profile does not exist', async () => {
      mockSelect.mockResolvedValueOnce({ data: [], error: null });
      mockSingle.mockResolvedValue({ data: null, error: null });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom
        .mockReturnValueOnce({ update: mockUpdate })
        .mockReturnValueOnce({ select: mockSelect2 });

      await expect(service.recordConsent('user-id', 'v1.0-2026')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws NotFoundException when secondary query returns an error', async () => {
      mockSelect.mockResolvedValueOnce({ data: [], error: null });
      mockSingle.mockResolvedValue({ data: null, error: { message: 'db error' } });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom
        .mockReturnValueOnce({ update: mockUpdate })
        .mockReturnValueOnce({ select: mockSelect2 });

      await expect(service.recordConsent('user-id', 'v1.0-2026')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('throws InternalServerErrorException on DB error', async () => {
      mockSelect.mockResolvedValueOnce({ data: null, error: { message: 'db error' } });

      await expect(service.recordConsent('user-id', 'v1.0-2026')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('recordConsentRefusal', () => {
    it('updates consent_refused_at and clears consent_granted_at, only when not previously refused', async () => {
      // Chain: from().update().eq().is().select() → { data: [...], error: null }
      const mockSelectRefusal = jest.fn().mockResolvedValue({ data: [{ id: 'user-id' }], error: null });
      const mockIsRefusal = jest.fn().mockReturnValue({ select: mockSelectRefusal });
      const mockEqRefusal = jest.fn().mockReturnValue({ is: mockIsRefusal });
      const mockUpdateRefusal = jest.fn().mockReturnValue({ eq: mockEqRefusal });
      mockFrom.mockReturnValueOnce({ update: mockUpdateRefusal });

      const result = await service.recordConsentRefusal('user-id');

      expect(mockFrom).toHaveBeenCalledWith('user_profiles');
      expect(mockUpdateRefusal).toHaveBeenCalledWith(
        expect.objectContaining({
          consent_refused_at: expect.any(String),
          consent_granted_at: null,
          consent_version: null,
        }),
      );
      expect(mockEqRefusal).toHaveBeenCalledWith('id', 'user-id');
      expect(mockIsRefusal).toHaveBeenCalledWith('consent_refused_at', null);
      expect(result).toEqual({ ok: true });
    });

    it('returns ok silently when no profile row exists (best-effort, zero rows)', async () => {
      const mockSelectRefusal = jest.fn().mockResolvedValue({ data: [], error: null });
      const mockIsRefusal = jest.fn().mockReturnValue({ select: mockSelectRefusal });
      const mockEqRefusal = jest.fn().mockReturnValue({ is: mockIsRefusal });
      const mockUpdateRefusal = jest.fn().mockReturnValue({ eq: mockEqRefusal });
      mockFrom.mockReturnValueOnce({ update: mockUpdateRefusal });

      const result = await service.recordConsentRefusal('user-id');
      expect(result).toEqual({ ok: true });
    });

    it('throws InternalServerErrorException on DB error', async () => {
      const mockSelectRefusal = jest.fn().mockResolvedValue({ data: null, error: { message: 'db error' } });
      const mockIsRefusal = jest.fn().mockReturnValue({ select: mockSelectRefusal });
      const mockEqRefusal = jest.fn().mockReturnValue({ is: mockIsRefusal });
      const mockUpdateRefusal = jest.fn().mockReturnValue({ eq: mockEqRefusal });
      mockFrom.mockReturnValueOnce({ update: mockUpdateRefusal });

      await expect(service.recordConsentRefusal('user-id')).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('deleteAccount', () => {
    it('calls delete_user_account RPC and then deletes auth user', async () => {
      mockRpc.mockResolvedValueOnce({ error: null });
      mockSupabase.client.auth.admin.deleteUser = jest.fn().mockResolvedValue({ error: null });

      await service.deleteAccount('user-id');

      expect(mockRpc).toHaveBeenCalledWith('delete_user_account', { target_user_id: 'user-id' });
      expect(mockSupabase.client.auth.admin.deleteUser).toHaveBeenCalledWith('user-id');
    });

    it('throws InternalServerErrorException when RPC fails', async () => {
      mockRpc.mockResolvedValueOnce({ error: { message: 'rpc error' } });

      await expect(service.deleteAccount('user-id')).rejects.toThrow(InternalServerErrorException);
    });

    it('throws InternalServerErrorException when auth deletion fails', async () => {
      mockRpc.mockResolvedValueOnce({ error: null });
      mockSupabase.client.auth.admin.deleteUser = jest.fn().mockResolvedValue({ error: { message: 'auth error' } });

      await expect(service.deleteAccount('user-id')).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('updateProfile', () => {
    it('updates biometric_enabled and returns ok', async () => {
      const mockEq2 = jest.fn().mockResolvedValue({ error: null });
      const mockUpdate2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ update: mockUpdate2 });

      const result = await service.updateProfile('user-id', { biometricEnabled: true });

      expect(mockFrom).toHaveBeenCalledWith('user_profiles');
      expect(mockUpdate2).toHaveBeenCalledWith({ biometric_enabled: true });
      expect(mockEq2).toHaveBeenCalledWith('id', 'user-id');
      expect(result).toEqual({ ok: true });
    });

    it('updates macro_visibility and returns ok', async () => {
      const mockEq2 = jest.fn().mockResolvedValue({ error: null });
      const mockUpdate2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ update: mockUpdate2 });

      const macroVisibility = { calories: true, protein: true, carbs: false, fat: false, sodium: false, fiber: false };
      const result = await service.updateProfile('user-id', { macroVisibility });

      expect(mockUpdate2).toHaveBeenCalledWith({ macro_visibility: macroVisibility });
      expect(result).toEqual({ ok: true });
    });

    it('merges partial macroVisibility with defaults — missing fields use DEFAULT_MACRO_VISIBILITY', async () => {
      const mockEq2 = jest.fn().mockResolvedValue({ error: null });
      const mockUpdate2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ update: mockUpdate2 });

      // Partial DTO: only calories explicitly set to false
      const result = await service.updateProfile('user-id', { macroVisibility: { calories: false } });

      // Missing fields filled from DEFAULT_MACRO_VISIBILITY
      expect(mockUpdate2).toHaveBeenCalledWith({
        macro_visibility: {
          calories: false,
          protein: true,
          carbs: true,
          fat: true,
          sodium: false,
          fiber: false,
        },
      });
      expect(result).toEqual({ ok: true });
    });

    it('updates both biometric_enabled and macro_visibility together', async () => {
      const mockEq2 = jest.fn().mockResolvedValue({ error: null });
      const mockUpdate2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ update: mockUpdate2 });

      const macroVisibility = { calories: true, protein: false, carbs: true, fat: false, sodium: false, fiber: false };
      const result = await service.updateProfile('user-id', { biometricEnabled: false, macroVisibility });

      expect(mockUpdate2).toHaveBeenCalledWith({
        biometric_enabled: false,
        macro_visibility: macroVisibility,
      });
      expect(result).toEqual({ ok: true });
    });

    it('throws InternalServerErrorException on DB error', async () => {
      const mockEq2 = jest.fn().mockResolvedValue({ error: { message: 'db error' } });
      const mockUpdate2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ update: mockUpdate2 });

      await expect(service.updateProfile('user-id', { biometricEnabled: true })).rejects.toThrow(
        InternalServerErrorException,
      );
    });
  });

  describe('getProfile', () => {
    const defaultMacroVisibility = {
      calories: true,
      protein: true,
      carbs: true,
      fat: true,
      sodium: false,
      fiber: false,
    };

    it('returns user profile with macroVisibility', async () => {
      const mockSingle2 = jest.fn().mockResolvedValue({
        data: {
          id: 'user-id',
          weight_kg: 80,
          height_cm: 180,
          biological_sex: 'M',
          birth_year: 1990,
          plan: 'free',
          created_at: '2026-05-01T00:00:00Z',
          lgpd_consent_at: null,
          macro_visibility: defaultMacroVisibility,
        },
        error: null,
      });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle2 });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ select: mockSelect2 });

      const result = await service.getProfile('user-id');

      expect(mockFrom).toHaveBeenCalledWith('user_profiles');
      expect(mockEq2).toHaveBeenCalledWith('id', 'user-id');
      expect(result).toEqual(expect.objectContaining({
        id: 'user-id',
        macroVisibility: defaultMacroVisibility,
      }));
    });

    it('returns default macroVisibility when column is null (legacy rows)', async () => {
      const mockSingle2 = jest.fn().mockResolvedValue({
        data: {
          id: 'user-id',
          weight_kg: null,
          height_cm: null,
          biological_sex: null,
          birth_year: null,
          plan: 'free',
          created_at: '2026-05-01T00:00:00Z',
          lgpd_consent_at: null,
          macro_visibility: null,
        },
        error: null,
      });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle2 });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ select: mockSelect2 });

      const result = await service.getProfile('user-id');

      expect(result.macroVisibility).toEqual(defaultMacroVisibility);
    });

    it('throws NotFoundException when profile does not exist', async () => {
      const mockSingle2 = jest.fn().mockResolvedValue({ data: null, error: null });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle2 });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ select: mockSelect2 });

      await expect(service.getProfile('user-id')).rejects.toThrow(NotFoundException);
    });

    it('throws InternalServerErrorException on DB error', async () => {
      const mockSingle2 = jest.fn().mockResolvedValue({ data: null, error: { message: 'db error' } });
      const mockEq2 = jest.fn().mockReturnValue({ single: mockSingle2 });
      const mockSelect2 = jest.fn().mockReturnValue({ eq: mockEq2 });
      mockFrom.mockReturnValueOnce({ select: mockSelect2 });

      await expect(service.getProfile('user-id')).rejects.toThrow(InternalServerErrorException);
    });
  });
});
