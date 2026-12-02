import { DiscoveryService } from '@nestjs/core';

export interface ActivityMethodOptions {
    /** Nome registrado no Temporal. Padrão: nome do método. */
    name?: string;
}

/** Marca um provider do Nest como contendo atividades do Temporal. */
export const Activity = DiscoveryService.createDecorator<void>();

/** Marca um método de um provider `@Activity()` como atividade do Temporal. */
export const ActivityMethod = DiscoveryService.createDecorator<ActivityMethodOptions>();
