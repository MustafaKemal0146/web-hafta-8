import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { ListEventsQueryDto } from './dto/list-events-query.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { WebhookService } from './webhook.service';

@Injectable()
export class EventsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly webhookService: WebhookService,
  ) {}

  async create(dto: CreateEventDto) {
    const event = await this.prisma.event.create({
      data: {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        city: dto.city,
        date: new Date(dto.date),
        maxParticipants: dto.maxParticipants,
      },
    });
    await this.webhookService.notifyEventCreated({
      event: 'event.created',
      data: { id: event.id, title: event.title, date: event.date.toISOString() },
    });
    return event;
  }

  async findAll(query: ListEventsQueryDto) {
    const where = {
      ...(query.category ? { category: query.category } : {}),
      ...(query.city ? { city: query.city } : {}),
    };
    const skip = (query.page - 1) * query.limit;
    const [total, items] = await this.prisma.$transaction([
      this.prisma.event.count({ where }),
      this.prisma.event.findMany({
        where,
        skip,
        take: query.limit,
        orderBy: { [query.sort]: query.order },
      }),
    ]);
    return {
      data: items,
      meta: {
        total,
        page: query.page,
        totalPages: Math.ceil(total / query.limit) || 1,
      },
    };
  }

  async findOne(id: number) {
    const event = await this.prisma.event.findUnique({ where: { id } });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async update(id: number, dto: UpdateEventDto) {
    await this.findOne(id);
    return this.prisma.event.update({
      where: { id },
      data: {
        ...dto,
        ...(dto.date ? { date: new Date(dto.date) } : {}),
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.event.delete({ where: { id } });
    return { success: true };
  }

  eventsForGraphQL() {
    return this.prisma.event.findMany({ orderBy: { date: 'asc' } });
  }

  eventForGraphQL(id: number) {
    return this.findOne(id);
  }

  async joinEvent(eventId: number, userId: number) {
    const event = await this.findOne(eventId);
    const participantCount = await this.prisma.eventParticipant.count({
      where: { eventId },
    });
    if (participantCount >= event.maxParticipants) {
      throw new ForbiddenException('Event is full');
    }
    await this.prisma.eventParticipant.upsert({
      where: { userId_eventId: { userId, eventId } },
      update: {},
      create: { userId, eventId },
    });
    return this.findOne(eventId);
  }

  async leaveEvent(eventId: number, userId: number) {
    await this.prisma.eventParticipant.deleteMany({ where: { eventId, userId } });
    return true;
  }

  myEvents(userId: number) {
    return this.prisma.event.findMany({
      where: { participations: { some: { userId } } },
      orderBy: { date: 'asc' },
    });
  }
}
