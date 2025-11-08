import { InputType, Field, ID } from '@nestjs/graphql';
import { IsUUID, IsOptional, IsDate } from 'class-validator';

@InputType()
export class UpdateReservationInput {
  @Field(() => ID)
  @IsUUID()
  id: string;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  startTime?: Date;

  @Field({ nullable: true })
  @IsOptional()
  @IsDate()
  endTime?: Date;
}
