import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import * as jwksRsa from 'jwks-rsa';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  sub: string;
  [key: string]: unknown;
}

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly jwksClient: jwksRsa.JwksClient;

  constructor(@Optional() configService?: ConfigService) {
    const supabaseUrl =
      configService?.get<string>('SUPABASE_URL') ||
      process.env.SUPABASE_URL ||
      '';
    
    if (!supabaseUrl) {
      throw new Error('SUPABASE_URL is not defined in environment');
    }

    this.jwksClient = jwksRsa({
      jwksUri: `${supabaseUrl}/auth/v1/.well-known/jwks.json`,
      cache: true,
      rateLimit: true,
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string };
      user: unknown;
    }>();

    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing or invalid Authorization header');
    }

    const token = authHeader.slice(7);

    try {
      // Use decode only to get kid, but verify strictly later
      const decoded = jwt.decode(token, { complete: true }) as { header: { kid?: string } } | null;
      if (!decoded?.header.kid) {
        throw new UnauthorizedException('Invalid token structure');
      }

      const signingKey = await this.jwksClient.getSigningKey(decoded.header.kid);
      const publicKey = signingKey.getPublicKey();

      const payload = jwt.verify(token, publicKey, {
        algorithms: ['RS256'], // Explicitly require RS256 for Supabase
      }) as JwtPayload;

      request.user = { user_id: payload.sub };
      return true;
    } catch (err) {
      if (err instanceof UnauthorizedException) throw err;
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}
