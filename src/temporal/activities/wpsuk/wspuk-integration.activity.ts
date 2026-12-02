import { Injectable, Logger } from '@nestjs/common';
import { Activity, ActivityMethod } from '../../decorators/activity.decorator.js';
import type { ISendBalanceTransferDto, OSendBalanceTransferDto } from './wpsuk-integration.dto.js';

@Injectable()
@Activity()
export class WpsUkIntegrationActivity {
    private readonly logger = new Logger(WpsUkIntegrationActivity.name);

    @ActivityMethod()
    async balanceTransferActivity(input: ISendBalanceTransferDto): Promise<OSendBalanceTransferDto> {
        this.logger.log('Performing balance transfer...');
        return {
            transferId: 'transfer-id-123', // Example ID
            timestamp: new Date().toISOString(),
        };
    }
}