import { InputType, Field, PartialType } from '@nestjs/graphql';
import { CreateCourtInput } from './create-court.input';
import { IsOptional, IsEnum } from 'class-validator';
import { CourtCategory } from '../enums/court-category.enum';

@InputType()
export class UpdateCourtInput extends PartialType(CreateCourtInput) {
  @Field({ nullable: true })
  @IsOptional()
  name?: string;

  @Field(() => CourtCategory, { nullable: true })
  @IsOptional()
  @IsEnum(CourtCategory)
  category?: CourtCategory;
}
