import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt, StrategyOptionsWithRequest } from 'passport-jwt';

import { ConfigService } from '@nestjs/config';
import { Request } from 'express';

function extractRefreshToken(req: Request): string | null {
  const headerToken = ExtractJwt.fromAuthHeaderAsBearerToken()(req);
  if (headerToken) return headerToken;
  return req.cookies?.['refresh_token'] || null;
}


@Injectable()
export class RtStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(cfg: ConfigService) {
    super({
      jwtFromRequest: extractRefreshToken,
      ignoreExpiration: false,
      secretOrKey: cfg.get<string>('JWT_REFRESH_SECRET'),
      passReqToCallback: true, 
    } as StrategyOptionsWithRequest);
  }

  validate(req: Request, payload: any) {
    const refreshToken =
      ExtractJwt.fromAuthHeaderAsBearerToken()(req) || req.cookies?.['refresh_token'];
    return { ...payload, refreshToken };
  }
}

