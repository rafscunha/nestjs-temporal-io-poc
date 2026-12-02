

export interface ICreateQuoteDto {
    currency: string;
    value: number;
}

export interface OCreateQuoteDto {
    brlAmount: number;
    fgnAmount: number;
    quote: string;
    id: string;
}

export interface IExecuteExchangeDto {
    clientName: string;
    clientTaxId: string;
    quoteId: string;
}

export interface OExecuteExchangeDto {
    timestamp: string;
}

export interface ICancelExchangeDto {
    quoteId: string;
}

export interface OCancelExchangeDto {
    timestamp: string;
}
