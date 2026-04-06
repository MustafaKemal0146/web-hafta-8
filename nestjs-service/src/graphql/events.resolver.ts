import { UseGuards } from '@nestjs/common';
import {
  Args,
  Context,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { GqlJwtAuthGuard } from '../auth/gql-jwt-auth.guard';
import { DataloaderService } from '../dataloader/dataloader.service';
import { EventModel } from '../events/event.model';
import { EventsService } from '../events/events.service';
import { UserModel } from '../users/user.model';

@Resolver(() => EventModel)
export class EventsResolver {
  constructor(
    private readonly eventsService: EventsService,
    private readonly dataloaders: DataloaderService,
  ) {}

  @Query(() => [EventModel])
  events() {
    return this.eventsService.eventsForGraphQL();
  }

  @Query(() => EventModel)
  event(@Args('id', { type: () => ID }) id: string) {
    return this.eventsService.eventForGraphQL(Number(id));
  }

  @UseGuards(GqlJwtAuthGuard)
  @Query(() => [EventModel])
  myEvents(@Context() context: { req: { user: { userId: number } } }) {
    return this.eventsService.myEvents(context.req.user.userId);
  }

  @UseGuards(GqlJwtAuthGuard)
  @Mutation(() => EventModel)
  joinEvent(
    @Args('eventId', { type: () => ID }) eventId: string,
    @Context() context: { req: { user: { userId: number } } },
  ) {
    return this.eventsService.joinEvent(Number(eventId), context.req.user.userId);
  }

  @UseGuards(GqlJwtAuthGuard)
  @Mutation(() => Boolean)
  leaveEvent(
    @Args('eventId', { type: () => ID }) eventId: string,
    @Context() context: { req: { user: { userId: number } } },
  ) {
    return this.eventsService.leaveEvent(Number(eventId), context.req.user.userId);
  }

  @ResolveField(() => [UserModel])
  participants(@Parent() event: EventModel) {
    return this.dataloaders.participantsByEventLoader.load(event.id);
  }
}
