import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { CourtsService } from './courts.service';
import { Court } from './entities/court.entity';
import { Reservation } from 'src/reservations/entities/reservation.entity';
import { GetCourtInput } from './dto/get-court.input';
import { CreateCourtInput } from './dto/create-court.input';
import { UpdateCourtInput } from './dto/update-court.input';
import { DeleteCourtResponse } from './dto/delete-court.response';
import { UseGuards } from '@nestjs/common';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { UserRole } from 'src/users/enums/user-role.enum';
import { GqlAuthGuard } from 'src/auth/guards/at.guard';


@Resolver(() => Court)
export class CourtsResolver {
  constructor(private readonly courtsService: CourtsService) {}

  @UseGuards(GqlAuthGuard)
  @Query(() => [Court])
  courts() {
    return this.courtsService.getAllCourts();
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => Court)
  court(@Args('input') input: GetCourtInput) {
    return this.courtsService.getCourtById(input.id);
  }

  @UseGuards(GqlAuthGuard)
  @Query(() => [Reservation])
  courtReservations(@Args('courtId') courtId: string) {
    return this.courtsService.getCourtReservations(courtId);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Court)
  createCourt(
    @Args('createCourtInput') input: CreateCourtInput
  ) {
    return this.courtsService.createCourt(input);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => Court)
  updateCourt(
    @Args('id') id: string,
    @Args('input') input: UpdateCourtInput,
  ) {
    return this.courtsService.updateCourt(id, input);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => DeleteCourtResponse)
  deleteCourt(@Args('id') id: string) {
    return this.courtsService.deleteCourt(id);
  }

  @UseGuards(GqlAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Mutation(() => DeleteCourtResponse)
  deleteAllCourts() {
    return this.courtsService.deleteAllCourts();
  }

}
