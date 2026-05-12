import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { CreateProfileDto } from './dto/create-profile.dto';
import { ConflictException } from '@nestjs/common';

const mockUsersService = {
  createProfile: jest.fn(),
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
