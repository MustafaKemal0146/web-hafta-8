import { Module } from '@nestjs/common';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { EventsResolver } from '../graphql/events.resolver';
import { UsersResolver } from '../graphql/users.resolver';
import { WebhookService } from './webhook.service';
import { DataloaderModule } from '../dataloader/dataloader.module';

@Module({
  imports: [DataloaderModule],
  controllers: [EventsController],
  providers: [EventsService, EventsResolver, UsersResolver, WebhookService],
  exports: [EventsService],
})
export class EventsModule {}
