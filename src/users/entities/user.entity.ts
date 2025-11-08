import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Field, ID, ObjectType, registerEnumType } from '@nestjs/graphql';
import { UserRole } from '../enums/user-role.enum';
import { Reservation } from 'src/reservations/entities/reservation.entity';

@ObjectType()
@Entity()
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column()
  name: string;

  @Field()
  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Field(() => UserRole)
  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role: UserRole;

  @Column({ type: 'text', nullable: true })
  hashedRefreshToken?: string | null;

  @Column({ type: 'text', nullable: true })
  resetToken?: string;

  @Column({ type: 'timestamptz', nullable: true })
  resetTokenExpiry?: Date | null;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  block?: string;

  @Field({ nullable: true })
  @Column({ type: 'text', nullable: true })
  apartment?: string;

  @OneToMany(() => Reservation, (reservation) => reservation.user)
  reservations: Reservation[];

  @Field()
  @CreateDateColumn()
  createdAt: Date;

  @Field()
  @UpdateDateColumn()
  updatedAt: Date;
}
