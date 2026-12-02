import * as wf from '@temporalio/workflow';

import type {FxIntegrationActivity} from '../activities/fx/fx-integration.activity.js';
import type {PixIntegrationActivity} from '../activities/pix/pix-integration.activity.js';
import type {WpsUkIntegrationActivity} from '../activities/wpsuk/wspuk-integration.activity.js';
import type {OCreatePaymentDto} from '../activities/pix/pix-integration.dto.js';

import {ICancelExchangeWorkflowDto, IExecuteExchangeDto, IStartExchangeWorkflowDto, OStartExchangeWorkflowDto} from './exchange.dto.js';

const {
  executeOrderActivity,
  createQuoteActivity,
  cancelOrderActivity,
  createPaymentActivity,
  balanceTransferActivity
} =
    wf.proxyActivities<
        Pick<
            FxIntegrationActivity,
            'executeOrderActivity'|'createQuoteActivity'|'cancelOrderActivity'>&
        Pick<PixIntegrationActivity, 'createPaymentActivity'>&
        Pick<WpsUkIntegrationActivity, 'balanceTransferActivity'>>({
      startToCloseTimeout: '5 minutes',
    });

// ##########################################################################################

export async function startExchangeWorkflow(input: IStartExchangeWorkflowDto):
    Promise<OStartExchangeWorkflowDto> {
  let newQuote =
      await createQuoteActivity({currency: input.currency, value: input.value});

  await wf.startChild(executeExchangeWorkflow, {
    args: [{quoteId: newQuote.id}],
    workflowId: `execute-exchange-${newQuote.id}`,
    taskQueue: 'exchange',
    parentClosePolicy: wf.ParentClosePolicy.ABANDON,
  });
  return { quoteId: newQuote.id };
}

// ##########################################################################################

export const setPaymentSuccessful =
    wf.defineSignal<[{id: string}]>('setPaymentSuccessful');

export const setCancelExchangeWorkflow = wf.defineSignal<[{quoteId: string}]>('setCancelExchangeWorkflow');

export const getExchangeWorkflowStatus = wf.defineQuery<'pending'|'paid'|'completed'|'cancelled'>('getExchangeWorkflowStatus');


export const getPaymentInfoUpdate = wf.defineUpdate<OCreatePaymentDto, []>('getPaymentInfoUpdate');

export async function executeExchangeWorkflow(input: IExecuteExchangeDto):
    Promise<void> {
  let isPaymentSuccessful = false;
  let paymentId: string|null = null;
  let status: 'pending'|'paid'|'completed'|'cancelled' = 'pending';
  let paymentInfo: OCreatePaymentDto|null = null;

  // ---------------------------------

  wf.setHandler(setPaymentSuccessful, (args) => {
    const {id} = args;
    if (id) {
      paymentId = id;
      isPaymentSuccessful = true;
      status = 'paid';
    }
  });

  wf.setHandler(setCancelExchangeWorkflow, (args) => {
    const {quoteId} = args;
    if (quoteId === input.quoteId) {
      status = 'cancelled';
    }
  });

  wf.setHandler(getExchangeWorkflowStatus, () => status);

  wf.setHandler(getPaymentInfoUpdate, async () => {
    paymentInfo = await createPaymentActivity({amount: 100});
    return paymentInfo;
  }, {
    validator: () => {
        if (paymentInfo) {
            throw new Error('Payment info has already been retrieved. This update can only be called once.');
        }
    }
  });

  // -------------------------------

//   paymentInfo = await createPaymentActivity({amount: 100});

  if (!await wf.condition(() => isPaymentSuccessful, '15 minutes')) {
    return;
  }

  const order = await executeOrderActivity({
    clientName: 'John Doe',
    clientTaxId: '123.456.789-00',
    quoteId: input.quoteId,
  });

  const balanceTransfer = await balanceTransferActivity({
    amount: 100,
    currency: 'BRL',
    destinationAccount: 'destination-account-123',
    sourceAccount: 'source-account-456',
  });
  status = 'completed';

  // The operation can be cancelled within 24 hours after the order is completed
  if (await wf.condition(() => status === 'cancelled', '24 hours')) {
    wf.executeChild(cancelExchangeWorkflow, {
        args: [{quoteId: input.quoteId}],
    });
  }
}

// ##########################################################################################

export async function cancelExchangeWorkflow(input: ICancelExchangeWorkflowDto):
    Promise<void> {
    await cancelOrderActivity({quoteId: input.quoteId});
    await balanceTransferActivity({
        amount: 100,
        currency: 'BRL',
        destinationAccount: 'source-account-456',
        sourceAccount: 'destination-account-123',
    });
}