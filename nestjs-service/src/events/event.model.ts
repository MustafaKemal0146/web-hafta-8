import { Field, ID, Int, ObjectType } from '@nestjs/graphql';
import { UserModel } from '../users/user.model';

@ObjectType()
export class EventModel {
  @Field(() => ID)
  id!: number;

  @Field()
  title!: string;

  @Field()
  description!: string;

  @Field()
  category!: string;

  @Field()
  city!: string;

  @Field()
  date!: Date;

  @Field(() => Int)
  maxParticipants!: number;

  @Field(() => [UserModel], { nullable: true })
  participants?: UserModel[];
}
