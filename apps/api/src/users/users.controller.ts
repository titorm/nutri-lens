import { Controller, Post, Body, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';
import { UsersService } from './users.service';
import type { CreateProfileDto } from './dto/create-profile.dto';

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
}
