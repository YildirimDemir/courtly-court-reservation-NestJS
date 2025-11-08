import { InputType, Field } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';
import { UserRole } from '../enums/user-role.enum';

@InputType()
export class UpdateUserRoleInput {
  @Field()
  @IsUUID()
  userId: string;

  @Field(() => UserRole)
  role: UserRole;
}
