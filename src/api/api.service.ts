import {Injectable, Logger} from '@nestjs/common';

import {TemporalClientService} from '../temporal/clients/temporal-client.service.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class ApiService {
    private readonly logger = new Logger(ApiService.name);
    private readonly temporalTaskQueue: string;
  constructor(private readonly temporalClient: TemporalClientService, private readonly configService: ConfigService) {
    this.temporalTaskQueue = this.configService.getOrThrow<string>('TEMPORAL_TASK_QUEUE');
  }

  async createQuote(currency: string, amount: number) {
    await this.temporalClient.getClient().workflow.start(
        'startExchangeWorkflow', {
          workflowId: `execute-exchange-${Date.now()}`,
          taskQueue: this.temporalTaskQueue,
          args: [currency, amount],
        });
  }

  async createPayment(quoteId: string) {
    const handle = await this.getWorkflowHandler(`execute-exchange-${quoteId}`);
    return await handle.executeUpdate('getPaymentInfoUpdate', {args: []});
  }

  async confirmPayment(quoteId: string) {
    const handle = await this.getWorkflowHandler(`execute-exchange-${quoteId}`);
    await handle.signal('setPaymentSuccessful', {id: 'payment-id-123'});
  }

  async cancelExchange(quoteId: string) {
    const handle = await this.getWorkflowHandler(`execute-exchange-${quoteId}`);
    await handle.signal('setCancelExchangeWorkflow', {quoteId});
  }

  async getPaymentStatus(quoteId: string) {
    const handle = await this.getWorkflowHandler(`execute-exchange-${quoteId}`);
    return await handle.query('getExchangeWorkflowStatus');
  }

  private async getWorkflowHandler(workflowId: string) {
    return this.temporalClient.getClient().workflow.getHandle(workflowId);
  }
}