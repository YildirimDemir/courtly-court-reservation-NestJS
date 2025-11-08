import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Court } from './entities/court.entity';
import { CourtCategory } from './enums/court-category.enum';
import { Reservation } from 'src/reservations/entities/reservation.entity';
import { UpdateCourtInput } from './dto/update-court.input';
import { CreateCourtInput } from './dto/create-court.input';

@Injectable()
export class CourtsService {
  constructor(
    @InjectRepository(Court)
    private readonly repo: Repository<Court>,
    @InjectRepository(Reservation)
    private readonly reservationRepo: Repository<Reservation>,
  ) {}

  async getAllCourts(): Promise<Court[]> {
    return this.repo.find({
      relations: ['reservations', 'reservations.user'], 
    });
  }

  async getCourtById(id: string): Promise<Court> {
    const court = await this.repo.findOne({
      where: { id },
      relations: ['reservations', 'reservations.user'], 
    });
    if (!court) throw new NotFoundException('Court not found.');
    return court;
  }

  async createCourt(input: CreateCourtInput): Promise<Court> {
    const exists = await this.repo.findOne({ where: { name: input.name } });
    if (exists) throw new BadRequestException('Court with this name already exists.');

    const court = this.repo.create({ name: input.name, category: input.category });
    return await this.repo.save(court);
  }

  async updateCourt(id: string, input: UpdateCourtInput): Promise<Court> {
    const court = await this.repo.findOne({ where: { id } });
    if (!court) throw new NotFoundException('Court not found.');

    if (input.name) court.name = input.name;
    if (input.category) court.category = input.category;

    return await this.repo.save(court);
  }

  async deleteCourt(id: string): Promise<{ message: string }> {
    const court = await this.repo.findOne({ where: { id } });
    if (!court) throw new NotFoundException('Court not found.');

    await this.repo.remove(court);
    return { message: 'Court deleted successfully.' };
  }

  async getCourtReservations(courtId: string): Promise<Reservation[]> {
    const court = await this.repo.findOne({
      where: { id: courtId },
      relations: ['reservations', 'reservations.user', 'reservations.court'], 
    });
    if (!court) throw new NotFoundException('Court not found.');

    return court.reservations ?? [];
  }

  async deleteAllCourts(): Promise<{ message: string }> {
    await this.repo.createQueryBuilder()
      .delete()
      .from('court') 
      .execute();

    return { message: 'All courts deleted successfully.' };
  }
}
