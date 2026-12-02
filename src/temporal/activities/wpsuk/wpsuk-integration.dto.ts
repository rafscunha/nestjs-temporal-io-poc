export interface ISendBalanceTransferDto {
    amount: number;
    currency: string;
    sourceAccount: string;
    destinationAccount: string;
}

export interface OSendBalanceTransferDto {
    transferId: string;
    timestamp: string;
}