import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty } from 'class-validator';

@InputType()
export class GetCourtInput {
  @Field()
  @IsNotEmpty()
  id: string;
}