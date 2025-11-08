import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { GetUsersInput } from './dto/get-users.input';
import { UpdateUserInfoInput } from './dto/update-user-info.input';
import { UpdateUserPasswordInput } from './dto/update-user-password.input';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../auth/guards/at.guard';
import { GetAuthUser } from 'src/common/decorators/get-auth-user.decorator';
import { UpdateUserRoleInput } from './dto/update-user-role.input';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { UserRole } from './enums/user-role.enum';
import { Roles } from 'src/auth/decorators/roles.decorator';

@Resolver(() => User)
export class UsersResolver {
  constructor(private readonly usersService: UsersService) {}

  @Query(() => [User], { name: 'getAllUsers' })
  @UseGuards(GqlAuthGuard)
  @Roles(UserRole.ADMIN)
  async getAllUsers(@Args('params', { nullable: true }) params?: GetUsersInput) {
    const result = await this.usersService.getAllUsers(params);
    return result.users;
  }

  @Query(() => User)
  @UseGuards(GqlAuthGuard)
  @Roles(UserRole.ADMIN)
  async getUserById(@Args('id') id: string) {
    return this.usersService.findUserById(id);
  }

  @Mutation(() => User)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async updateUserInfo(
    @GetAuthUser('sub') authUserId: string,
    @Args('id') id: string,
    @Args('data') dto: UpdateUserInfoInput,
  ) {
    return this.usersService.updateUserInfo(authUserId, id, dto);
  }

  @Mutation(() => User)
  @UseGuards(GqlAuthGuard)
  async updateUserPassword(
    @GetAuthUser('sub') authUserId: string,
    @Args('id') id: string,
    @Args('data') dto: UpdateUserPasswordInput,
  ) {
    return this.usersService.updateUserPassword(authUserId, id, dto);
  }
  
  @Mutation(() => User)
  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  updateUserRole(
    @Args('updateUserRoleInput') input: UpdateUserRoleInput,
    @GetAuthUser() authUser: User,
  ) {
    return this.usersService.updateUserRole(authUser, input);
  }

  @Mutation(() => User)
  @UseGuards(GqlAuthGuard)
  async deleteUser(
    @GetAuthUser('sub') authUserId: string,
    @Args('id') id: string,
  ) {
    return this.usersService.deleteUserById(authUserId, id);
  }
}
