  import { Controller, Get, Post, Body, Query } from '@nestjs/common';
  import { ApiBody, type ApiBodyOptions, ApiQuery, ApiTags } from '@nestjs/swagger';
  import { ApiService } from './api.service.js';

const quoteIdBody: ApiBodyOptions = {
  schema: {
    type: 'object',
    required: ['quoteId'],
    properties: { quoteId: { type: 'string', example: 'quote-123' } },
  },
};

@ApiTags('temporal')
@Controller('temporal')
export class ApiController {
  constructor(private readonly apiService: ApiService) {}

  @Post('create-quote')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['currency', 'amount'],
      properties: {
        currency: { type: 'string', example: 'USD' },
        amount: { type: 'number', example: 100 },
      },
    },
  })
  async createQuote(@Body('currency') currency: string, @Body('amount') amount: number) {
    return await this.apiService.createQuote(currency, amount);
  }

  @Post('create-payment')
  @ApiBody(quoteIdBody)
  async createPayment(@Body('quoteId') quoteId: string) {
    return await this.apiService.createPayment(quoteId);
  }

  @Post('confirm-payment')
  @ApiBody(quoteIdBody)
  async confirmPayment(@Body('quoteId') quoteId: string) {
    return await this.apiService.confirmPayment(quoteId);
  }

  @Post('cancel-exchange')
  @ApiBody(quoteIdBody)
  async cancelExchange(@Body('quoteId') quoteId: string) {
    return await this.apiService.cancelExchange(quoteId);
  }

  @Get('get-payment-status')
  @ApiQuery({ name: 'quoteId', type: String, example: 'quote-123' })
  async getPaymentStatus(@Query('quoteId') quoteId: string) {
    return await this.apiService.getPaymentStatus(quoteId);
  }
}
