# Akwaba Concierge

A prototype AI assistant for a restaurant, Sam's Chop Bar. It chats with a customer, guides them through the menu, places the order and creates a payment link.

Built with [Mastra](https://mastra.ai/), TypeScript and Google's `gemini-3.5-flash-lite` model.

## How it works

The assistant has three tools:

| Tool | What it does |
| --- | --- |
| `menuTool` | Returns the dishes and their prices. |
| `orderTool` | Places the order and works out the total. |
| `paymentTool` | Creates a Paystack payment link for an order that was placed. |

**The AI never sets a price.** The order total is calculated in code from the menu, and the payment tool takes an order ID instead of an amount. A customer cannot talk the assistant into a lower price.

If online payment is not set up or Paystack does not respond, the assistant offers cash on delivery.

## Run it

You need Node.js 22.13 or later and a [Gemini API key](https://aistudio.google.com/apikey).

```shell
npm ci
cp .env.example .env   # add your Gemini key; a Paystack test key is optional
npm run dev
```

Open [http://localhost:4111](http://localhost:4111) to chat with the assistant in Mastra Studio.

## Check it

```shell
npm run typecheck
npm test
npm run build
```

The tests cover the tools without calling Gemini or Paystack. They do not test how the AI model replies.

## Limits

- The menu is a short sample list in `src/mastra/menu.ts`.
- Orders are kept in memory, so they are lost when the server restarts.
- It creates payment links but does not check whether a payment was completed.
