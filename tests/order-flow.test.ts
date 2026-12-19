import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { salesAgent } from '../src/mastra/agents/sales-agent';
import { orderTool } from '../src/mastra/tools/order-tool';
import { paymentTool } from '../src/mastra/tools/payment-tool';

// Tools run here the way the agent runs them, including input validation.
const run = (tool: { execute?: unknown }, input: unknown) =>
  (tool.execute as (input: unknown, context: unknown) => Promise<any>)(input, {});

const order = {
  items: [
    { name: 'Banku and Fish', quantity: 2 },
    { name: 'fufu and soup', quantity: 1, notes: 'Light soup, goat' },
  ],
  deliveryLocation: 'Near the Total Filling Station',
  paymentMethod: 'online',
};

const fetchMock = vi.fn();

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('PAYSTACK_SECRET_KEY', 'test-key');
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

test('every tool named in the instructions is available to the agent', async () => {
  const instructions = String(await salesAgent.getInstructions());
  const named = new Set(instructions.match(/\b\w+Tool\b/g));

  expect([...named].sort()).toEqual(Object.keys(await salesAgent.listTools()).sort());
});

test('the order total comes from menu prices', async () => {
  expect(await run(orderTool, order)).toMatchObject({ success: true, total: 48 });
});

test('a dish that is not on the menu is refused', async () => {
  const result = await run(orderTool, { ...order, items: [{ name: 'Pizza', quantity: 1 }] });

  expect(result).toEqual({ success: false, message: '"Pizza" is not on the menu.' });
});

test('the payment link charges the order total in pesewas', async () => {
  fetchMock.mockResolvedValue(
    Response.json({ status: true, data: { authorization_url: 'https://checkout.paystack.com/abc', reference: 'ref1' } }),
  );
  const { orderId } = await run(orderTool, order);

  const result = await run(paymentTool, { orderId, email: 'ama@example.com' });

  expect(result).toMatchObject({ success: true, authorizationUrl: 'https://checkout.paystack.com/abc' });
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ amount: 4800, currency: 'GHS' });
});

test('no payment is requested for an order that does not exist', async () => {
  expect(await run(paymentTool, { orderId: 'made-up', email: 'ama@example.com' })).toMatchObject({ success: false });
  expect(fetchMock).not.toHaveBeenCalled();
});

test('the customer is offered cash when Paystack fails', async () => {
  fetchMock.mockRejectedValue(new Error('network down'));
  const { orderId } = await run(orderTool, order);

  const result = await run(paymentTool, { orderId, email: 'ama@example.com' });

  expect(result.success).toBe(false);
  expect(result.message).toContain('cash on delivery');
});
