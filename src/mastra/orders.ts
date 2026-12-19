import { randomUUID } from 'node:crypto';
import { findMenuItem } from './menu';

export interface OrderRequest {
  items: { name: string; quantity: number; notes?: string }[];
  deliveryLocation: string;
  paymentMethod: 'online' | 'cash';
}

export interface Order extends OrderRequest {
  id: string;
  total: number;
}

// Kept in memory: this is a prototype, so orders are lost when the server restarts.
const orders = new Map<string, Order>();

/** Prices come from the menu, never from the AI, so a chat cannot change what an order costs. */
export function placeOrder(request: OrderRequest): Order {
  let total = 0;
  for (const { name, quantity } of request.items) {
    const menuItem = findMenuItem(name);
    if (!menuItem) throw new Error(`"${name}" is not on the menu.`);
    total += menuItem.price * quantity;
  }

  const order = { ...request, id: randomUUID(), total };
  orders.set(order.id, order);
  return order;
}

export const findOrder = (id: string) => orders.get(id);
