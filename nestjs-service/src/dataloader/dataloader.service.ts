import { Injectable, Scope } from '@nestjs/common';
import DataLoader from 'dataloader';
import { PrismaService } from '../prisma/prisma.service';

@Injectable({ scope: Scope.DEFAULT })
export class DataloaderService {
  constructor(private readonly prisma: PrismaService) {}

  readonly participantsByEventLoader = new DataLoader<number, { id: number; name: string; email: string }[]>(
    async (eventIds) => {
      const rows = await this.prisma.eventParticipant.findMany({
        where: { eventId: { in: [...eventIds] } },
        include: { user: { select: { id: true, name: true, email: true } } },
      });
      const map = new Map<number, { id: number; name: string; email: string }[]>();
      eventIds.forEach((id) => map.set(id, []));
      for (const row of rows) {
        map.get(row.eventId)?.push(row.user);
      }
      return eventIds.map((id) => map.get(id) ?? []);
    },
  );

  readonly joinedEventsByUserLoader = new DataLoader<number, {
    id: number;
    title: string;
    description: string;
    category: string;
    city: string;
    date: Date;
    maxParticipants: number;
    createdAt: Date;
    updatedAt: Date;
  }[]>(
    async (userIds) => {
      const rows = await this.prisma.eventParticipant.findMany({
        where: { userId: { in: [...userIds] } },
        include: { event: true },
      });
      const map = new Map<number, typeof rows[number]['event'][]>();
      userIds.forEach((id) => map.set(id, []));
      for (const row of rows) {
        map.get(row.userId)?.push(row.event);
      }
      return userIds.map((id) => map.get(id) ?? []);
    },
  );
}
