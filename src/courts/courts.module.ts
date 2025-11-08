import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CourtsService } from './courts.service';
import { CourtsResolver } from './courts.resolver';
import { Court } from './entities/court.entity';
import { Reservation } from 'src/reservations/entities/reservation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Court, Reservation])],
  providers: [CourtsResolver, CourtsService],
})
export class CourtsModule {}
