
export interface IExecuteExchangeDto {
    quoteId: string;
}

export interface IStartExchangeWorkflowDto {
    currency: string;
    value: number;
}
export interface OStartExchangeWorkflowDto {
    quoteId: string;
}

export interface ICancelExchangeWorkflowDto {
    quoteId: string;
}