import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager'; 
import { Cache } from 'cache-manager';
import { UsersService } from 'src/users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Tokens } from './types/tokens.type';
import { hashValue } from './utils/hash.util';
import { UserRole } from 'src/users/enums/user-role.enum';
import { MailService } from 'src/mail/mail.service';
import { generateVerificationCode } from './utils/generate-verification-code';

@Injectable()
export class AuthService {
  private readonly siteSakinleri = [
    { email: 'yildirimdemir77@gmail.com', block: 'A', apartment: 'A1' },
    { email: 'ylddmr0505@gmail.com', block: 'B', apartment: 'B6' },
  ];

  constructor(
    private users: UsersService,
    private jwt: JwtService,
    private cfg: ConfigService,
    private mail: MailService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  async sendEmailVerificationCode(email: string) {
    const siteUser = this.siteSakinleri.find(u => u.email === email);
    if (!siteUser) {
      throw new BadRequestException('Bu email kayıt için uygun değil.');
    }

    const exists = await this.users.findByEmail(email);
    if (exists) throw new BadRequestException('Bu email zaten kayıtlı.');

    const code = generateVerificationCode();
    await this.cache.set(`verify:${email}`, code, 1000 * 60 * 5); 

    await this.mail.sendVerificationCode(email, code);
    return { message: 'Doğrulama kodu gönderildi.' };
  }

  async verifyEmailCode(email: string, code: string) {
    const storedCode = await this.cache.get<string>(`verify:${email}`);

    if (!storedCode || storedCode !== code) {
      throw new BadRequestException('Kod yanlış veya süresi dolmuş.');
    }

    await this.cache.set(`verified:${email}`, true, 1000 * 60 * 10); 
    await this.cache.del(`verify:${email}`);

    return { message: 'Email doğrulandı.' };
  }

  async register(dto: RegisterDto) {
    const { name, email, password, passwordConfirm, role } = dto;

    const isVerified = await this.cache.get<boolean>(`verified:${email}`);
    if (!isVerified) {
      throw new BadRequestException('Lütfen önce email adresinizi doğrulayın.');
    }

    if (password !== passwordConfirm) {
      throw new BadRequestException('Şifreler uyuşmuyor!');
    }

    const exists = await this.users.findByEmail(email);
    if (exists) throw new BadRequestException('Bu kullanıcı zaten kayıtlı.');

    const siteUser = this.siteSakinleri.find(u => u.email === email);
    if (!siteUser) {
      throw new BadRequestException('Email site sakinleri arasında bulunamadı.');
    }

    const hashed = await hashValue(password, this.cfg);

    const user = await this.users['repo'].save({
      name,
      email,
      password: hashed,
      role: role ?? UserRole.USER,
      block: siteUser.block,
      apartment: siteUser.apartment,
    });

    await this.cache.del(`verified:${email}`); 

    const tokens = await this.issueTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);

    await this.mail.sendUserWelcome(user.name, user.email);

    return {
      message: 'Kullanıcı oluşturuldu.',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        block: user.block,
        apartment: user.apartment,
      },
      tokens,
    };
  }

  async login(dto: LoginDto): Promise<{ user: any; tokens: Tokens }> {
    const user = await this.users.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('Geçersiz bilgiler');

    const ok = await bcrypt.compare(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Geçersiz bilgiler');

    const tokens = await this.issueTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return { user: { id: user.id, name: user.name, email: user.email }, tokens };
  }

  async logout(userId: string) {
    await this.users.setRefreshToken(userId, null);
    return { message: 'Çıkış yapıldı' };
  }

  async refresh(userId: string, refreshToken: string): Promise<Tokens> {
    const user = await this.users.findUserById(userId);
    if (!user || !user.hashedRefreshToken) throw new UnauthorizedException();

    const match = await bcrypt.compare(refreshToken, user.hashedRefreshToken);
    if (!match) throw new UnauthorizedException();

    const tokens = await this.issueTokens(user.id, user.email);
    await this.updateRefreshToken(user.id, tokens.refreshToken);
    return tokens;
  }

  private async issueTokens(sub: string, email: string): Promise<Tokens> {
    const payload = { sub, email };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.cfg.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.cfg.get<string>('JWT_ACCESS_EXPIRES') || '15m',
    });

    const refreshToken = await this.jwt.signAsync(payload, {
      secret: this.cfg.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.cfg.get<string>('JWT_REFRESH_EXPIRES') || '7d',
    });

    return { accessToken, refreshToken };
  }

  private async updateRefreshToken(userId: string, rt: string) {
    const hashedRt = await hashValue(rt, this.cfg);
    await this.users.setRefreshToken(userId, hashedRt);
  }
}