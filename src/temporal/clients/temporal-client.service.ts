import {Injectable, Logger, OnModuleDestroy, OnModuleInit} from '@nestjs/common';
import {ConfigService} from '@nestjs/config';

import { Client, Connection } from '@temporalio/client';

@Injectable()
export class TemporalClientService implements OnModuleInit, OnModuleDestroy {

  private readonly logger = new Logger(TemporalClientService.name);

  private readonly connectionAddress: string;
  private readonly temporalNamespace: string;
  private readonly temporalTaskQueue: string;

  private connection?: Connection;
  private temporalClient?: Client;

  constructor(private readonly configService: ConfigService) {
    this.connectionAddress =
        this.configService.getOrThrow<string>('TEMPORAL_ADDRESS');
    this.temporalNamespace =
        this.configService.getOrThrow<string>('TEMPORAL_NAMESPACE');
    this.temporalTaskQueue =
        this.configService.getOrThrow<string>('TEMPORAL_TASK_QUEUE');
  }

  async onModuleInit() {

    this.connection = await Connection.connect({ address: this.connectionAddress });

    this.temporalClient = new Client({
      connection: this.connection,
      namespace: this.temporalNamespace,
    });
    this.logger.log(`Temporal client initialized with namespace: ${this.temporalNamespace}`);
  }

  async onModuleDestroy() {
    if (this.connection) {
      await this.connection.close();
    }
    this.logger.log('Temporal client connection closed');
  }

  getClient(): Client {
    if (!this.temporalClient) {
      throw new Error('Temporal client is not initialized.');
    }
    return this.temporalClient;
  }
}
