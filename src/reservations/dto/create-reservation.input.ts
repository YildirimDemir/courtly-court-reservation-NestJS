import { InputType, Field, ID } from '@nestjs/graphql';
import { IsUUID, IsDate } from 'class-validator';

@InputType()
export class CreateReservationInput {
  // @Field(() => ID)
  // @IsUUID()
  // userId: string;

  @Field(() => ID)
  @IsUUID()
  courtId: string;

  @Field()
  @IsDate()
  startTime: Date;

  @Field()
  @IsDate()
  endTime: Date;
}
