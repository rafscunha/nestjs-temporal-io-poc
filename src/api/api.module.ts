import { Module } from '@nestjs/common';
import { TemporalModule } from '../temporal/temporal.module.js';
import { ApiService } from './api.service.js';
import { ApiController } from './api.controller.js';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [TemporalModule, ConfigModule.forRoot()],
  controllers: [ApiController],
  providers: [ApiService],
})
export class ApiModule {}
