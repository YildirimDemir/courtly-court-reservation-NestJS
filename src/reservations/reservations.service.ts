import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Reservation } from './entities/reservation.entity';
import { Repository, LessThan, MoreThan, Not } from 'typeorm';
import { CreateReservationInput } from './dto/create-reservation.input';
import { UpdateReservationInput } from './dto/update-reservation.input';
import { Court } from 'src/courts/entities/court.entity';
import { User } from 'src/users/entities/user.entity';
import { differenceInHours } from 'date-fns'; 
import { GraphQLError } from 'graphql';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly repo: Repository<Reservation>,

    @InjectRepository(Court)
    private readonly courtRepo: Repository<Court>,

    @InjectRepository(User) 
    private readonly userRepo: Repository<User>,
  ) {}

  async getAllReservations(): Promise<Reservation[]> {
    return this.repo.find({ relations: ['user', 'court'] });
  }

  async getReservation(id: string): Promise<Reservation> {
    const reservation = await this.repo.findOne({
      where: { id },
      relations: ['user', 'court'],
    });
    if (!reservation) throw new NotFoundException('Reservation not found.');
    return reservation;
  }

  // async createReservation(
  //   input: CreateReservationInput,
  //   user: User,
  // ): Promise<Reservation> {
  //   // Court'u bul
  //   const court = await this.courtRepo.findOne({ where: { id: input.courtId } });
  //   if (!court) throw new NotFoundException('Court not found.');

  //   // Zaman çakışmasını kontrol et
  //   const overlapping = await this.repo.findOne({
  //     where: {
  //       court: { id: input.courtId },
  //       startTime: LessThan(input.endTime),
  //       endTime: MoreThan(input.startTime),
  //     },
  //   });
  //   if (overlapping)
  //     throw new BadRequestException('This court is already reserved for this time slot.');

  //   // Reservation oluştur
  //   const reservation = this.repo.create({
  //     user, // auth user buradan geliyor
  //     court,
  //     startTime: input.startTime,
  //     endTime: input.endTime,
  //   });

  //   // Kaydet
  //   const savedReservation = await this.repo.save(reservation);

  //   // Console ile kontrol et
  //   console.log('Saved reservation:', savedReservation);

  //   // Direkt save edilen objeyi döndür
  //   return savedReservation;
  // }

  async createReservation(
    input: CreateReservationInput,
    user: User,
  ): Promise<Reservation> {
    // Süre kontrolü (maks 2 saat)
    const durationInMs = new Date(input.endTime).getTime() - new Date(input.startTime).getTime();
    const durationInHours = durationInMs / (1000 * 60 * 60);

  if (durationInHours > 2) {
    throw new GraphQLError('Reservation cannot be longer than 2 hours.');
  }

    // Court'u bul
    const court = await this.courtRepo.findOne({ where: { id: input.courtId } });
    if (!court) throw new NotFoundException('Court not found.');

    // Zaman çakışmasını kontrol et
    const overlapping = await this.repo.findOne({
      where: {
        court: { id: input.courtId },
        startTime: LessThan(input.endTime),
        endTime: MoreThan(input.startTime),
      },
    });
    if (overlapping)
      throw new BadRequestException('This court is already reserved for this time slot.');

    // Reservation oluştur
    const reservation = this.repo.create({
      user, // auth user
      court,
      startTime: input.startTime,
      endTime: input.endTime,
    });

    // Kaydet ve relations ile geri döndür
    const savedReservation = await this.repo.save(reservation);

    return this.repo.findOneOrFail({
      where: { id: savedReservation.id },
      relations: ['user', 'court'],
    });
  }

  async updateReservationTime(input: UpdateReservationInput): Promise<Reservation> {
    const reservation = await this.repo.findOne({
      where: { id: input.id },
      relations: ['court'],
    });
    if (!reservation) throw new NotFoundException('Reservation not found.');

    const overlap = await this.repo.findOne({
      where: {
        court: { id: reservation.court.id },
        id: Not(input.id),
        startTime: LessThan(input.endTime ?? reservation.endTime),
        endTime: MoreThan(input.startTime ?? reservation.startTime),
      },
    });

    if (overlap) {
      throw new BadRequestException('This court is already reserved for this new time slot.');
    }

    if (input.startTime) reservation.startTime = input.startTime;
    if (input.endTime) reservation.endTime = input.endTime;

    return this.repo.save(reservation);
  }

  async deleteReservation(id: string): Promise<{ message: string }> {
    const reservation = await this.repo.findOne({ where: { id } });
    if (!reservation) throw new NotFoundException('Reservation not found.');

    await this.repo.remove(reservation);
    return { message: 'Reservation deleted successfully.' };
  }
}
