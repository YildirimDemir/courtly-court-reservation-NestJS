import { CanActivate, ExecutionContext, Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Request } from 'express';

@Injectable()
export class RateLimitGuard implements CanActivate {
  private requestsMap = new Map<string, { count: number; lastRequest: number }>();

  private readonly TIME_WINDOW = 5 * 60 * 1000;
  private readonly MAX_REQUESTS = 5;

  canActivate(context: ExecutionContext): boolean {
    const req: Request = context.switchToHttp().getRequest();
    const ip: string = req.ip || req.connection.remoteAddress || 'unknown';

    const now = Date.now();
    const userData = this.requestsMap.get(ip);

    if (!userData) {
      this.requestsMap.set(ip, { count: 1, lastRequest: now });
      return true;
    }

    if (now - userData.lastRequest > this.TIME_WINDOW) {
      this.requestsMap.set(ip, { count: 1, lastRequest: now });
      return true;
    }

    if (userData.count >= this.MAX_REQUESTS) {
      throw new HttpException(
        'Too many requests. Please try again later.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    this.requestsMap.set(ip, {
      count: userData.count + 1,
      lastRequest: userData.lastRequest,
    });

    return true;
  }
}
