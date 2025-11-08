import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { CourtCategory } from '../enums/court-category.enum';
import { Reservation } from 'src/reservations/entities/reservation.entity';

@ObjectType()
@Entity()
export class Court {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field(() => CourtCategory)
  @Column({ type: 'enum', enum: CourtCategory })
  category: CourtCategory;

  @Field(() => [Reservation], { nullable: true })
  @OneToMany(() => Reservation, (reservation) => reservation.court)
  reservations?: Reservation[];
}
