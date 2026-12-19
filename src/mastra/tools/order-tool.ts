import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { placeOrder } from '../orders';

export const orderTool = createTool({
  id: 'place-order',
  description: 'Place the order once the customer has confirmed the summary. Returns the order ID and the total.',
  inputSchema: z.object({
    items: z
      .array(
        z.object({
          name: z.string().describe('Dish name exactly as it appears on the menu'),
          quantity: z.number().int().min(1).max(50),
          notes: z.string().optional().describe('Choices such as soup, protein or sides'),
        }),
      )
      .min(1),
    deliveryLocation: z.string().trim().min(1).describe('Where to deliver, with a nearby landmark'),
    paymentMethod: z.enum(['online', 'cash']),
  }),
  outputSchema: z.object({
    success: z.boolean(),
    orderId: z.string().optional(),
    total: z.number().optional().describe('Order total in Ghana cedis'),
    message: z.string(),
  }),
  execute: async (request) => {
    try {
      const order = placeOrder(request);
      return { success: true, orderId: order.id, total: order.total, message: 'Order placed.' };
    } catch (error) {
      return { success: false, message: error instanceof Error ? error.message : 'The order could not be placed.' };
    }
  },
});
