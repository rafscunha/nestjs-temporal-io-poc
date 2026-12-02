import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DiscoveryModule } from '@nestjs/core';
import { TemporalWorkerService } from './workers/temporal-worker.service.js';
import { TemporalClientService } from './clients/temporal-client.service.js';
import { TemporalActivityExplorer } from './temporal-activity-explorer.service.js';
import { FxIntegrationActivity } from './activities/fx/fx-integration.activity.js';
import { PixIntegrationActivity } from './activities/pix/pix-integration.activity.js';
import { WpsUkIntegrationActivity } from './activities/wpsuk/wspuk-integration.activity.js';

@Module({
    imports: [ConfigModule.forRoot(), DiscoveryModule],
    providers: [
        TemporalWorkerService,
        TemporalClientService,
        TemporalActivityExplorer,
        FxIntegrationActivity,
        PixIntegrationActivity,
        WpsUkIntegrationActivity,
    ],
    exports: [TemporalClientService],
})
export class TemporalModule {
}
