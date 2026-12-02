import { Injectable, Logger } from '@nestjs/common';
import { Activity, ActivityMethod } from '../../decorators/activity.decorator.js';
import type { ICreatePaymentDto, IGetPayerDataDto, OCreatePaymentDto, OGetPayerDataDto } from './pix-integration.dto.js';

@Injectable()
@Activity()
export class PixIntegrationActivity {
    private readonly logger = new Logger(PixIntegrationActivity.name);

    @ActivityMethod()
    async createPaymentActivity(input: ICreatePaymentDto): Promise<OCreatePaymentDto> {
        this.logger.log('Creating payment...');
        return {
            paymentId: 'payment-id-123', // Example ID
            expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // Expires in 15 minutes
        };
    }

    @ActivityMethod()
    async getPayerDataActivity(input: IGetPayerDataDto): Promise<OGetPayerDataDto> {
        this.logger.log('Getting payer data...');
        return {
            clientName: 'John Doe', // Example name
            clientTaxId: '123.456.789-00', // Example tax ID
        };
    }
}