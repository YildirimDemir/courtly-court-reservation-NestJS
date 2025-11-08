import { Body, Controller, HttpCode, Post, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { GqlAuthGuard } from './guards/at.guard';
import { RefreshTokenGuard } from './guards/rt.guard';
import { GetCurrentUser } from './decorators/get-current-user.decarator';
import { RateLimitGuard } from './guards/rate-limiting.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('request-email-verification')
  async requestEmailVerification(@Body('email') email: string) {
    return this.auth.sendEmailVerificationCode(email);
  }

  @Post('verify-email-code')
  async verifyEmailCode(@Body() body: { email: string; code: string }) {
    return this.auth.verifyEmailCode(body.email, body.code);
  }

  @Post('register')
  async register(@Body() dto: RegisterDto, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.register(dto);

    this.setAuthCookies(res, result.tokens.accessToken, result.tokens.refreshToken);

    return {
      message: 'User Created',
      user: result.user,
    };
  }

  @UseGuards(RateLimitGuard)
  @HttpCode(200)
  @Post('login')
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { user, tokens } = await this.auth.login(dto);
    this.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { user };
  }

  @UseGuards(GqlAuthGuard)
  @Post('logout')
  async logout(@GetCurrentUser('sub') userId: string, @Res({ passthrough: true }) res: Response) {
    await this.auth.logout(userId);
    res.clearCookie('access_token');
    res.clearCookie('refresh_token');
    return { message: 'Logged out' };
  }

  @UseGuards(RefreshTokenGuard)
  @Post('refresh')
  async refresh(
    @GetCurrentUser('sub') userId: string,
    @GetCurrentUser('refreshToken') refreshToken: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const tokens = await this.auth.refresh(userId, refreshToken);
    this.setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    return { ok: true };
  }

  private setAuthCookies(res: Response, at: string, rt: string) {
    res.cookie('access_token', at, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // prod: true (HTTPS)
      maxAge: 1000 * 60 * 15, // 15m
      path: '/',
    });
    res.cookie('refresh_token', rt, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false, // prod: true
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7d
      path: '/',
    });
  }
}
