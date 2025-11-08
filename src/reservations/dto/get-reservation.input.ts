import { InputType, Field, ID } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class GetReservationInput {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
