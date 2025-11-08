import { registerEnumType } from '@nestjs/graphql';

export enum CourtCategory {
  FOOTBALL = 'Football',
  BASKETBALL = 'Basketball',
  TENNIS = 'Tennis',
}

registerEnumType(CourtCategory, {
  name: 'CourtCategory', 
  description: 'The category of the court', 
});
