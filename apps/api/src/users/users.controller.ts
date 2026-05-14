import { Controller, Get, Post, Patch, Delete, Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';
import { UsersService } from './users.service';
import type { CreateProfileDto } from './dto/create-profile.dto';
import { RecordConsentDto } from './dto/record-consent.dto';
import type { UpdateProfileDto } from './dto/update-profile.dto';

interface AuthenticatedRequest {
  user: { user_id: string };
}

@Controller('api/v1/users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('profile')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  createProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateProfileDto,
  ) {
    return this.usersService.createProfile(req.user.user_id, dto);
  }

  @Get('profile')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  getProfile(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.usersService.getProfile(req.user.user_id);
  }

  @Patch('profile')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  updateProfile(
    @Req() req: AuthenticatedRequest,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(req.user.user_id, dto);
  }

  // V1 stub: professional E2EE key exchange is V2 (Epic 10). Returns null for all consumer users.
  @Post('key-envelope')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  getKeyEnvelope(): { envelope: null } {
    return { envelope: null };
  }

  @Post('consent')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  recordConsent(
    @Req() req: AuthenticatedRequest,
    @Body() dto: RecordConsentDto,
  ) {
    return this.usersService.recordConsent(req.user.user_id, dto.consentVersion);
  }

  @Post('consent/refusal')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  recordConsentRefusal(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.usersService.recordConsentRefusal(req.user.user_id);
  }

  @Delete('account')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  deleteAccount(
    @Req() req: AuthenticatedRequest,
  ) {
    return this.usersService.deleteAccount(req.user.user_id);
  }
}
