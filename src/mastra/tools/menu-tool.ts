import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { menu } from '../menu';

export const menuTool = createTool({
  id: 'get-menu',
  description: 'Get the dishes on the menu with their prices in Ghana cedis',
  inputSchema: z.object({}),
  outputSchema: z.object({
    items: z.array(z.object({ name: z.string(), price: z.number(), size: z.string() })),
  }),
  execute: async () => ({ items: menu }),
});
