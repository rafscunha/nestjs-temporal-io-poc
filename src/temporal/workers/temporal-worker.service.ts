import { Injectable, Logger, OnApplicationBootstrap, OnApplicationShutdown } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NativeConnection, Worker } from '@temporalio/worker';
import { fileURLToPath } from 'node:url';
import { TemporalActivityExplorer } from '../temporal-activity-explorer.service.js';

@Injectable()
export class TemporalWorkerService implements OnApplicationBootstrap, OnApplicationShutdown {
    private readonly logger = new Logger(TemporalWorkerService.name);

    private connection?: NativeConnection;
    private worker?: Worker;
    private runPromise?: Promise<void>;

    private readonly connectionAddress: string;
    private readonly temporalNamespace: string;
    private readonly temporalTaskQueue: string;
    private readonly workflowsPath: string = fileURLToPath(new URL('../workflows/index.js', import.meta.url));


    constructor(
        private readonly configService: ConfigService,
        private readonly activityExplorer: TemporalActivityExplorer,
    ) {
        this.connectionAddress = this.configService.getOrThrow<string>('TEMPORAL_ADDRESS');
        this.temporalNamespace = this.configService.getOrThrow<string>('TEMPORAL_NAMESPACE');
        this.temporalTaskQueue = this.configService.getOrThrow<string>('TEMPORAL_TASK_QUEUE');
    }

    async onApplicationBootstrap() {
        this.connection = await NativeConnection.connect({ address: this.connectionAddress });
        this.worker = await Worker.create({
            connection: this.connection,
            namespace: this.temporalNamespace,
            taskQueue: this.temporalTaskQueue,
            workflowsPath: this.workflowsPath,
            activities: this.activityExplorer.explore(),
            shutdownGraceTime: '10s',
        });

        this.runPromise = this.worker.run();
        void this.runPromise.catch((err) => {
            this.logger.error('Worker run failed', err);
        });
        this.logger.log(`Temporal worker started on task queue: ${this.temporalTaskQueue}`);
    }

    async onApplicationShutdown(signal?: string) {
        if (!this.worker) {
            await this.connection?.close();
            return;
        }
        // The Temporal runtime may have already started shutting down on SIGINT/SIGTERM.
        if (this.worker.getState() === 'RUNNING') {
            this.worker.shutdown();
        }
        try{
            await this.runPromise;
        } finally {
            await this.connection?.close();
        }
        this.logger.log(`Temporal worker shut down gracefully on signal: ${signal}`);
    }
}