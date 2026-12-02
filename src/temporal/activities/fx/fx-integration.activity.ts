import { Injectable, Logger } from '@nestjs/common';
import { Activity, ActivityMethod } from '../../decorators/activity.decorator.js';
import type { ICreateQuoteDto, OCreateQuoteDto, IExecuteExchangeDto, OExecuteExchangeDto, ICancelExchangeDto, OCancelExchangeDto } from './fx-integration.dto.js';

@Injectable()
@Activity()
export class FxIntegrationActivity {
    private readonly logger = new Logger(FxIntegrationActivity.name);

    @ActivityMethod()
    async createQuoteActivity(input: ICreateQuoteDto): Promise<OCreateQuoteDto> {
        this.logger.log('Creating quote...');
        return {
            brlAmount: input.value * 5.0, // Example conversion rate
            fgnAmount: input.value,
            quote: `${input.value} ${input.currency} to BRL`,
            id: 'quote-id-123', // Example ID
        };
    }

    @ActivityMethod()
    async executeOrderActivity(input: IExecuteExchangeDto): Promise<OExecuteExchangeDto> {
        this.logger.log('Executing order...');
        return {
            timestamp: new Date().toISOString(),
        };
    }

    @ActivityMethod()
    async cancelOrderActivity(input: ICancelExchangeDto): Promise<OCancelExchangeDto> {
        this.logger.log('Cancelling order...');
        return {
            timestamp: new Date().toISOString(),
        };
    }
}