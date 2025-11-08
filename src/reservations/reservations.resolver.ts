import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ReservationsService } from './reservations.service';
import { Reservation } from './entities/reservation.entity';
import { CreateReservationInput } from './dto/create-reservation.input';
import { UpdateReservationInput } from './dto/update-reservation.input';
import { GetAuthUser } from 'src/common/decorators/get-auth-user.decorator';
import { User } from 'src/users/entities/user.entity';
import { DeleteReservationInput } from './dto/delete-reservation.input';
import { GetReservationInput } from './dto/get-reservation.input';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from 'src/auth/guards/at.guard';

@Resolver(() => Reservation)
export class ReservationsResolver {
  constructor(private readonly reservationsService: ReservationsService) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => [Reservation])
  reservations() {
    return this.reservationsService.getAllReservations();
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => Reservation)
  reservation(@Args('input') input: GetReservationInput) {
    return this.reservationsService.getReservation(input.id);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => Reservation, { nullable: true })
  createReservation(
    @Args('input') input: CreateReservationInput,
    @GetAuthUser() user: User,
  ) {
    console.log('Auth user:', user);
    return this.reservationsService.createReservation(input, user);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => Reservation)
  updateReservationTime(@Args('input') input: UpdateReservationInput) {
    return this.reservationsService.updateReservationTime(input);
  }

  @UseGuards(GqlAuthGuard)
  @Mutation(() => String)
  deleteReservation(@Args('input') input: DeleteReservationInput) {
    return this.reservationsService.deleteReservation(input.id).then(() => 'Reservation deleted successfully.');
  }
}
