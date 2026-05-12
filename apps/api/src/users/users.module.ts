import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { AuthGuard } from '../common/guards/auth.guard';
import { SupabaseService } from '../common/supabase/supabase.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService, AuthGuard, SupabaseService],
})
export class UsersModule {}
