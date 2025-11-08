import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt';
import { GetUsersInput } from './dto/get-users.input';
import { UpdateUserInfoInput } from './dto/update-user-info.input';
import { UpdateUserPasswordInput } from './dto/update-user-password.input';
import { UserRole } from './enums/user-role.enum';
import { UpdateUserRoleInput } from './dto/update-user-role.input';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  async getAllUsers(params?: GetUsersInput, limit = 10, page = 1) {
    const skip = (page - 1) * limit;

    const [users, total] = await this.repo.findAndCount({
      where: params,
      take: limit,
      skip,
    });

    return {
      users,
      total,
      page,
      limit,
    };
  }

  async findUserById(id: string) {
    const user = await this.repo.findOne({
      where: { id },
      relations: ['reservations'], 
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }


  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOne({ where: { email } });
  }

  async updateUserInfo(authUserId: string, id: string, dto: UpdateUserInfoInput) {
    if (authUserId !== id) {
      throw new ForbiddenException('You are not allowed to update this user');
    }

    const user = await this.findUserById(id);

    // Email kontrolü
    if (dto.email && dto.email !== user.email) {
      const existing = await this.repo.findOne({ where: { email: dto.email } });
      if (existing && existing.id !== id) {
        throw new BadRequestException('Email already in use');
      }
    }

    // Block ve Apartment kontrolü
    if (!dto.block || !dto.apartment) {
      throw new BadRequestException('Block and Apartment are required.');
    }

    // Güncelleme
    Object.assign(user, dto);
    return await this.repo.save(user);
  }

  async updateUserPassword(authUserId: string, id: string, dto: UpdateUserPasswordInput) {
    if (authUserId !== id) {
      throw new ForbiddenException('You are not allowed to change another user’s password');
    }

    const user = await this.findUserById(id);

    const isMatch = await bcrypt.compare(dto.currentPassword, user.password);
    if (!isMatch) {
      throw new ForbiddenException('Current password is incorrect');
    }

    if (dto.newPassword !== dto.confirmNewPassword) {
      throw new BadRequestException('New passwords do not match');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    user.password = hashed;
    return await this.repo.save(user);
  }

  async updateUserRole(authUser: User, dto: UpdateUserRoleInput) {
    if (authUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can change roles');
    }

    const user = await this.findUserById(dto.userId);

    if (user.role === UserRole.ADMIN) {
      throw new ForbiddenException('You cannot change the role of another admin');
    }

    user.role = dto.role;
    return this.repo.save(user);
  }

  async deleteUserById(authUserId: string, id: string) {
    if (authUserId !== id) {
      throw new ForbiddenException('You are not allowed to delete another user');
    }

    const user = await this.findUserById(id);
    return await this.repo.remove(user);
  }

  async setRefreshToken(userId: string, hashedRt: string | null) {
    await this.repo.update({ id: userId }, { hashedRefreshToken: hashedRt });
  }
}