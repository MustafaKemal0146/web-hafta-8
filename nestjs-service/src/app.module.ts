import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
import { Request } from 'express';
import { UsersModule } from './users/users.module';
import { EventsModule } from './events/events.module';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './prisma/prisma.module';
import { DataloaderModule } from './dataloader/dataloader.module';
import { RootController } from './root.controller';

@Module({
  controllers: [RootController],
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      inject: [ConfigService],
      useFactory: () => ({
        autoSchemaFile: join(process.cwd(), 'src/graphql/schema.gql'),
        sortSchema: true,
        playground: true,
        context: ({ req }: { req: Request }) => ({ req }),
        formatError: (formattedError) => ({
          message: formattedError.message,
          path: formattedError.path,
          extensions: {
            ...formattedError.extensions,
            problem: {
              type: 'https://httpstatuses.com/400',
              title: 'GraphQL Error',
              status: 400,
              detail: formattedError.message,
              instance: '/graphql',
            },
          },
        }),
      }),
    }),
    PrismaModule,
    DataloaderModule,
    AuthModule,
    UsersModule,
    EventsModule,
  ],
})
export class AppModule {}
