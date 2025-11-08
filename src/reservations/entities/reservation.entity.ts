import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Court } from 'src/courts/entities/court.entity';
import { User } from 'src/users/entities/user.entity';
import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';

@ObjectType()
@Entity()
export class Reservation {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field(() => User)
  @ManyToOne(() => User, (user) => user.reservations)
  user: User;

  @Field(() => Court)
  @ManyToOne(() => Court, (court) => court.reservations)
  court: Court;

  @Field()
  @Column({ type: 'timestamptz' })
  startTime: Date;

  @Field()
  @Column({ type: 'timestamptz' })
  endTime: Date;
}
