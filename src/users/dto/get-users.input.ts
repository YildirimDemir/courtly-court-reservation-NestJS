import { IsOptional, IsUUID } from 'class-validator';
import { Field, InputType } from '@nestjs/graphql';

@InputType()
export class GetUsersInput {
  @Field({ nullable: true })
  @IsOptional()
  @IsUUID()
  id?: string;
}