import { Injectable, Logger } from '@nestjs/common';
import { DiscoveryService, MetadataScanner } from '@nestjs/core';
import { Activity, ActivityMethod } from './decorators/activity.decorator.js';

export type ActivityFn = (...args: any[]) => Promise<unknown> | unknown;

@Injectable()
export class TemporalActivityExplorer {
    private readonly logger = new Logger(TemporalActivityExplorer.name);

    constructor(
        private readonly discoveryService: DiscoveryService,
        private readonly metadataScanner: MetadataScanner,
    ) {}

    explore(): Record<string, ActivityFn> {
        const activities: Record<string, ActivityFn> = {};

        const wrappers = this.discoveryService.getProviders({ metadataKey: Activity.KEY });

        for (const wrapper of wrappers) {
            const { instance, metatype } = wrapper;
            const className = metatype?.name ?? 'UnknownProvider';

            if (!instance || !wrapper.isDependencyTreeStatic() || wrapper.isTransient) {
                throw new Error(
                    `@Activity() provider "${className}" must be singleton-scoped (no REQUEST/TRANSIENT scope).`,
                );
            }

            const prototype = Object.getPrototypeOf(instance);
            for (const methodName of this.metadataScanner.getAllMethodNames(prototype)) {
                const options = this.discoveryService.getMetadataByDecorator(ActivityMethod, wrapper, methodName);
                if (!options) continue;

                const activityName = options.name ?? methodName;
                if (activityName in activities) {
                    throw new Error(`Duplicate Temporal activity name "${activityName}" (in ${className}).`);
                }

                activities[activityName] = instance[methodName].bind(instance);
                this.logger.log(`Registered activity "${activityName}" (${className}.${methodName})`);
            }
        }

        return activities;
    }
}
