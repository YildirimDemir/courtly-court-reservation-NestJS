import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private readonly mailerService: MailerService) {}

  async sendVerificationCode(email: string, code: string) {
    await this.mailerService.sendMail({
      to: email,
      from: '"Company Name" <company@email.com>',
      subject: 'Email Verification Code',
      template: './verification',
      context: {
        code,
      },
    });
  }

  async sendUserWelcome(name: string, email: string) {
    await this.mailerService.sendMail({
      to: email,
      from: '"Company Name" <company@email.com>',
      subject: 'Welcome to Platform',
      template: './welcome',
      context: {
        name,
        email,
        loginUrl: 'http://localhost:3000',
      },
    });
  }
}
