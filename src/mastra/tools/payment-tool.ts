import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

export const paymentTool = createTool({
  id: 'initialize-payment',
  description: 'Initialize a Paystack transaction to get a payment link for the customer',
  inputSchema: z.object({
    email: z.string().email().describe('The email address of the customer'),
    amount: z.number().describe('The total order amount in Cedis'),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    authorization_url: z.string().optional().describe('The URL to give to the user to complete payment'),
    reference: z.string().optional().describe('The transaction reference'),
    message: z.string().describe('Message about the payment initialization status'),
  }),
  execute: async ({ context }) => {
    const { email, amount } = context;
    
    // Paystack expects amount in pesewas (smallest currency unit), so multiply by 100
    const amountInPesewas = amount * 100;
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    if (!secretKey || secretKey.trim() === '' || secretKey === 'your_paystack_secret_key_here') {
      console.error('Paystack Configuration Error: PAYSTACK_SECRET_KEY is missing or invalid in environment variables.');
      return {
        success: false,
        message: 'The restaurant\'s payment system is currently misconfigured (Missing API Key). Please inform the customer that online payments are temporarily unavailable and offer Cash on Delivery or manual MoMo instead.',
      };
    }

    try {
      const response = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          amount: amountInPesewas,
          // You could also add other metadata here if needed
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.status) {
        console.error('Paystack Error:', { status: response.status, data });
        
        if (response.status === 401 || response.status === 403) {
           return {
             success: false,
             message: 'The restaurant\'s payment system is currently misconfigured (Invalid API Key). Please inform the customer that online payments are temporarily unavailable and offer Cash on Delivery or manual MoMo instead.',
           };
        }

        return {
          success: false,
          message: data?.message || 'Failed to initialize payment due to an unknown gateway error.',
        };
      }

      return {
        success: true,
        authorization_url: data.data.authorization_url,
        reference: data.data.reference,
        message: 'Payment link generated successfully. Ask the user to click the link to pay.',
      };
    } catch (error) {
      console.error('Paystack Exception:', error);
      return {
        success: false,
        message: 'An error occurred while communicating with the payment gateway.',
      };
    }
  },
});
