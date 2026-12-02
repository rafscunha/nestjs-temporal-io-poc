
export interface ICreatePaymentDto {
    amount: number;
}

export interface OCreatePaymentDto {
    paymentId: string;
    expiresAt: string;
}

export interface IGetPayerDataDto {
    paymentId: string;
}

export interface OGetPayerDataDto {
    clientName: string;
    clientTaxId: string;
}