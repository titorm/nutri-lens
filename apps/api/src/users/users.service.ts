import { ConflictException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { SupabaseService } from '../common/supabase/supabase.service';
import type { CreateProfileDto } from './dto/create-profile.dto';
import type { UpdateProfileDto } from './dto/update-profile.dto';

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

  async recordConsent(userId: string, consentVersion: string): Promise<{ ok: true }> {
    const { data, error } = await this.supabase.client
      .from('user_profiles')
      .update({
        consent_granted_at: new Date().toISOString(),
        consent_version: consentVersion,
      })
      .eq('id', userId)
      .is('consent_granted_at', null)
      .select('id');

    if (error) {
      throw new InternalServerErrorException('Failed to record consent');
    }

    if (!data || data.length === 0) {
      // Either profile does not exist yet, or consent was already recorded (idempotent)
      // Re-query to distinguish the two cases
      const { data: existing, error: existingError } = await this.supabase.client
        .from('user_profiles')
        .select('id, consent_granted_at')
        .eq('id', userId)
        .single();

      if (existingError || !existing) {
        throw new NotFoundException('User profile not found — complete profile setup before granting consent');
      }
      // consent_granted_at already set — idempotent, return ok
    }

    return { ok: true };
  }

  async recordConsentRefusal(userId: string): Promise<{ ok: true }> {
    // Clears consent_granted_at to ensure the record unambiguously reflects refusal (F-4).
    // Guard .is('consent_refused_at', null) ensures only the first refusal timestamp is recorded (F-8).
    // If no profile row exists yet (user refused during onboarding before profile creation),
    // the UPDATE matches zero rows — this is acceptable; the refusal is best-effort (F-3).
    const { data, error } = await this.supabase.client
      .from('user_profiles')
      .update({
        consent_refused_at: new Date().toISOString(),
        consent_granted_at: null,
        consent_version: null,
      })
      .eq('id', userId)
      .is('consent_refused_at', null)
      .select('id');

    if (error) {
      throw new InternalServerErrorException('Failed to record consent refusal');
    }

    // Zero rows: profile not yet created or refusal already recorded — both are acceptable.
    void data;

    return { ok: true };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto): Promise<{ ok: true }> {
    const { error } = await this.supabase.client
      .from('user_profiles')
      .update({
        ...(dto.biometricEnabled !== undefined && { biometric_enabled: dto.biometricEnabled }),
      })
      .eq('id', userId);

    if (error) {
      throw new InternalServerErrorException('Failed to update user profile');
    }

    return { ok: true };
  }

  async deleteAccount(userId: string): Promise<{ deleted: true }> {
    // NOTE: Two-phase deletion. If RPC succeeds but auth deletion fails,
    // the client receives 500 and can retry. On retry the RPC finds no rows
    // (silent success) and attempts auth deletion again. This retry-only
    // strategy is intentional for v1 — no compensation mechanism needed.
    const { error: rpcError } = await this.supabase.client.rpc('delete_user_account', {
      target_user_id: userId,
    });

    if (rpcError) {
      throw new InternalServerErrorException('Failed to delete user data');
    }

    const { error: authError } = await this.supabase.client.auth.admin.deleteUser(userId);

    if (authError) {
      throw new InternalServerErrorException('Failed to delete auth user');
    }

    return { deleted: true };
  }
}
