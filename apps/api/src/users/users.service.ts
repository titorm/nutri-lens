import { ConflictException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { SupabaseService } from '../common/supabase/supabase.service';
import type { CreateProfileDto } from './dto/create-profile.dto';

interface CreateProfileResult {
  profileId: string;
  goalsId: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly supabase: SupabaseService) {}

  async createProfile(userId: string, dto: CreateProfileDto): Promise<CreateProfileResult> {
    const currentYear = new Date().getFullYear();
    const isMinor = currentYear - dto.birthYear < 18;

    const { data, error } = await this.supabase.client.rpc('create_user_profile', {
      p_user_id: userId,
      p_weight_kg: dto.weightKg,
      p_height_cm: dto.heightCm,
      p_biological_sex: dto.biologicalSex,
      p_birth_year: dto.birthYear,
      p_objective: dto.objective,
      p_is_minor: isMinor,
      p_daily_calories: dto.goals.dailyCalories,
      p_daily_protein_g: dto.goals.dailyProteinG,
      p_daily_carbs_g: dto.goals.dailyCarbsG,
      p_daily_fat_g: dto.goals.dailyFatG,
      p_daily_sodium_mg: dto.goals.dailySodiumMg ?? null,
      p_daily_fiber_g: dto.goals.dailyFiberG ?? null,
    });

    if (error) {
      if (error.code === '23505') {
        throw new ConflictException('Profile already exists for this user');
      }
      throw new InternalServerErrorException('Failed to create user profile');
    }

    const result = data as { profileId: string; goalsId: string };

    if (!result?.profileId || !result?.goalsId) {
      throw new InternalServerErrorException('Profile creation returned incomplete data');
    }

    return { profileId: result.profileId, goalsId: result.goalsId };
  }
}
