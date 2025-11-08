import { IsEmail, IsNotEmpty, IsOptional, MinLength } from 'class-validator';
import { UserRole } from 'src/users/enums/user-role.enum';

export class RegisterDto {
  @IsNotEmpty()
  name: string;

  @IsEmail()
  email: string;

  @MinLength(7)
  password: string;

  @IsNotEmpty()
  passwordConfirm: string;

  @IsOptional()
  role?: UserRole;

  @IsNotEmpty()
  block: string;

  @IsNotEmpty()
  apartment: string;
}
