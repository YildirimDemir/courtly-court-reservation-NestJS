import { InputType, Field, ID } from '@nestjs/graphql';
import { IsUUID } from 'class-validator';

@InputType()
export class DeleteReservationInput {
  @Field(() => ID)
  @IsUUID()
  id: string;
}
