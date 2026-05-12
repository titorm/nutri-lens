import { Controller, Post, Delete, Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';
import { UsersService } from './users.service';
import type { CreateProfileDto } from './dto/create-profile.dto';
import { RecordConsentDto } from './dto/record-consent.dto';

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
