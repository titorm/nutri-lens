import { Controller, Post, Req, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from '../common/guards/auth.guard';

interface AuthenticatedRequest {
  user: { user_id: string };
}

@Controller('auth')
export class AuthController {
  @Post('profile/init')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.CREATED)
  initProfile(@Req() req: AuthenticatedRequest): { user_id: string; initialized: boolean } {
    // Stub — full implementation in Story 1.7
    return { user_id: req.user.user_id, initialized: true };
  }
}
