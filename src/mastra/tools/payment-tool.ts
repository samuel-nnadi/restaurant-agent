import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { findOrder } from '../orders';

const unavailable = {
  success: false,
  message: 'Online payment is unavailable right now. Offer cash on delivery instead.',
};

export const paymentTool = createTool({
  id: 'initialize-payment',
  description: 'Create a Paystack payment link for an order that has already been placed',
  inputSchema: z.object({
    orderId: z.string().describe('The order ID returned by place-order'),
    email: z.email().describe('The email address of the customer'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    authorizationUrl: z.string().optional().describe('The link the customer opens to pay'),
    reference: z.string().optional().describe('The transaction reference'),
    message: z.string(),
  }),
  execute: async ({ orderId, email }) => {
    const order = findOrder(orderId);
    if (!order) return { success: false, message: 'Order not found. Place the order first.' };

    const secretKey = process.env.PAYSTACK_SECRET_KEY;
    if (!secretKey) {
      console.error('PAYSTACK_SECRET_KEY is not set.');
      return unavailable;
    }

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: { Authorization: `Bearer ${secretKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          amount: Math.round(order.total * 100), // Paystack takes pesewas, not cedis
          currency: 'GHS',
          metadata: { orderId },
        }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = await response.json();

      if (!response.ok || !body.status) {
        console.error('Paystack refused the payment:', response.status, body.message);
        return unavailable;
      }

      return {
        success: true,
        authorizationUrl: body.data.authorization_url,
        reference: body.data.reference,
        message: 'Payment link created. Ask the customer to open it to pay.',
      };
    } catch (error) {
      console.error('Could not reach Paystack:', error);
      return unavailable;
    }
  },
});
