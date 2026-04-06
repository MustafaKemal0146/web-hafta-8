import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { DataloaderService } from '../dataloader/dataloader.service';
import { EventModel } from '../events/event.model';
import { UserModel } from '../users/user.model';

@Resolver(() => UserModel)
export class UsersResolver {
  constructor(private readonly dataloaders: DataloaderService) {}

  @ResolveField(() => [EventModel])
  joinedEvents(@Parent() user: UserModel) {
    return this.dataloaders.joinedEventsByUserLoader.load(user.id);
  }
}
