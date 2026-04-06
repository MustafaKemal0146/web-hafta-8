import { Field, ID, ObjectType } from '@nestjs/graphql';
import { EventModel } from '../events/event.model';

@ObjectType()
export class UserModel {
  @Field(() => ID)
  id!: number;

  @Field()
  name!: string;

  @Field()
  email!: string;

  @Field(() => [EventModel], { nullable: true })
  joinedEvents?: EventModel[];
}
