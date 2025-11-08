import { Module, forwardRef } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager'; 
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { GqlAuthGuard } from './guards/at.guard';
import { JwtStrategy } from './strategies/jwt.strategy';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    JwtModule.register({}),
    PassportModule,
    forwardRef(() => UsersModule),
    CacheModule.register(), 
  ],
  providers: [AuthService, JwtStrategy, GqlAuthGuard],
  controllers: [AuthController],
  exports: [AuthService, GqlAuthGuard],
})
export class AuthModule {}
