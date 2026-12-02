import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { ApiModule } from './api/api.module.js';
import { TemporalModule } from './temporal/temporal.module.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ApiModule, TemporalModule, ConfigModule.forRoot()],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
