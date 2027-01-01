import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { Project } from './entities/project.entity';
import { Event } from './entities/event.entity';
import { Alert } from './entities/alert.entity';
import { SignalController } from './signal.controller';
import { SignalService } from './signal.service';
import { PollerService } from './poller.service';
import { SeedService } from './seed.service';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'better-sqlite3',
        database: config.get<string>('DATABASE_PATH') || 'signal-nest.sqlite',
        entities: [Project, Event, Alert],
        synchronize: true,
      }),
    }),
    TypeOrmModule.forFeature([Project, Event, Alert]),
  ],
  controllers: [SignalController],
  providers: [SignalService, PollerService, SeedService],
})
export class AppModule {}
