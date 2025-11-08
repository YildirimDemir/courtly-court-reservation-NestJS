import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsEnum } from 'class-validator';
import { CourtCategory } from '../enums/court-category.enum';

@InputType()
export class CreateCourtInput {
  @Field()
  @IsNotEmpty()
  name: string;

  @Field(() => CourtCategory)
  @IsEnum(CourtCategory)
  category: CourtCategory;
}
