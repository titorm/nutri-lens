import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { SupabaseService } from '../common/supabase/supabase.service';
import { ConflictException, InternalServerErrorException } from '@nestjs/common';
import type { CreateProfileDto } from './dto/create-profile.dto';

const mockRpc = jest.fn();

const mockSupabase = {
  client: {
    rpc: mockRpc,
  },
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: SupabaseService, useValue: mockSupabase },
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
});
