import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { CreateProfileDto } from './dto/create-profile.dto';
import { RecordConsentDto } from './dto/record-consent.dto';
import { ConflictException } from '@nestjs/common';

const mockUsersService = {
  createProfile: jest.fn(),
  recordConsent: jest.fn(),
  recordConsentRefusal: jest.fn(),
  deleteAccount: jest.fn(),
  updateProfile: jest.fn(),
  getProfile: jest.fn(),
};

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    })
      .overrideGuard(AuthGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile();

    controller = module.get<UsersController>(UsersController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('POST /profile', () => {
    it('creates a profile and returns success', async () => {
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

      mockUsersService.createProfile.mockResolvedValue({ profileId: 'user-id', goalsId: 'goal-id' });

      const req = { user: { user_id: 'user-id' } };
      const result = await controller.createProfile(req as never, dto);

      expect(mockUsersService.createProfile).toHaveBeenCalledWith('user-id', dto);
      expect(result).toEqual({ profileId: 'user-id', goalsId: 'goal-id' });
    });

    it('propagates ConflictException from service', async () => {
      mockUsersService.createProfile.mockRejectedValue(new ConflictException('Profile already exists'));
      const dto: CreateProfileDto = {
        weightKg: 80,
        heightCm: 180,
        biologicalSex: 'M',
        birthYear: 1990,
        objective: 'maintain',
        goals: { dailyCalories: 2000, dailyProteinG: 100, dailyCarbsG: 250, dailyFatG: 60 },
      };
      const req = { user: { user_id: 'user-id' } };
      await expect(controller.createProfile(req as never, dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('GET /profile', () => {
    it('returns user profile with macroVisibility', async () => {
      const profile = {
        id: 'user-id',
        plan: 'free',
        createdAt: '2026-05-01T00:00:00Z',
        macroVisibility: { calories: true, protein: true, carbs: true, fat: true, sodium: false, fiber: false },
      };
      mockUsersService.getProfile.mockResolvedValue(profile);

      const req = { user: { user_id: 'user-id' } };
      const result = await controller.getProfile(req as never);

      expect(mockUsersService.getProfile).toHaveBeenCalledWith('user-id');
      expect(result).toEqual(profile);
    });
  });

  describe('POST /consent', () => {
    it('records consent and returns success', async () => {
      const dto: RecordConsentDto = { consentVersion: 'v1.0-2026' };
      mockUsersService.recordConsent.mockResolvedValue({ ok: true });

      const req = { user: { user_id: 'user-id' } };
      const result = await controller.recordConsent(req as never, dto);

      expect(mockUsersService.recordConsent).toHaveBeenCalledWith('user-id', 'v1.0-2026');
      expect(result).toEqual({ ok: true });
    });
  });

  describe('POST /consent/refusal', () => {
    it('records consent refusal and returns ok', async () => {
      mockUsersService.recordConsentRefusal.mockResolvedValue({ ok: true });

      const req = { user: { user_id: 'user-id' } };
      const result = await controller.recordConsentRefusal(req as never);

      expect(mockUsersService.recordConsentRefusal).toHaveBeenCalledWith('user-id');
      expect(result).toEqual({ ok: true });
    });
  });

  describe('PATCH /profile', () => {
    it('updates biometric_enabled and returns ok', async () => {
      mockUsersService.updateProfile.mockResolvedValue({ ok: true });
      const req = { user: { user_id: 'user-id' } };
      const result = await controller.updateProfile(req as never, { biometricEnabled: true });
      expect(mockUsersService.updateProfile).toHaveBeenCalledWith('user-id', { biometricEnabled: true });
      expect(result).toEqual({ ok: true });
    });

    it('updates macroVisibility and returns ok', async () => {
      mockUsersService.updateProfile.mockResolvedValue({ ok: true });
      const req = { user: { user_id: 'user-id' } };
      const macroVisibility = { calories: true, protein: false, carbs: true, fat: false, sodium: false, fiber: false };
      const result = await controller.updateProfile(req as never, { macroVisibility });
      expect(mockUsersService.updateProfile).toHaveBeenCalledWith('user-id', { macroVisibility });
      expect(result).toEqual({ ok: true });
    });
  });

  describe('POST /key-envelope', () => {
    it('returns envelope null for V1 stub', () => {
      const result = controller.getKeyEnvelope();
      expect(result).toEqual({ envelope: null });
    });
  });

  describe('DELETE /account', () => {
    it('deletes account and returns success', async () => {
      mockUsersService.deleteAccount.mockResolvedValue({ deleted: true });

      const req = { user: { user_id: 'user-id' } };
      const result = await controller.deleteAccount(req as never);

      expect(mockUsersService.deleteAccount).toHaveBeenCalledWith('user-id');
      expect(result).toEqual({ deleted: true });
    });
  });
});
