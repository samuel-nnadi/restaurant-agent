# Sam's Chop Bar Akwaba Concierge (Restaurant Agent)

Welcome to the **Akwaba Concierge** project! This is an AI-powered digital assistant built for Sam's Chop Bar. The agent is designed to guide customers from hunger to a confirmed order with the hospitality of a local host.

Built on the [Mastra](https://mastra.ai/) framework and utilizing Google's `gemma-4-31b-it` model, this agent handles menu navigation, order customization, pricing calculations, and logistics planning (e.g., location landmarks and MoMo payments).

## Features

- **Menu Navigation:** Explains staples like Waakye, Fufu, Banku, and Jollof, along with their specific accompaniments.
- **Order Customization:** Tailors orders based on protein, soup, and side choices.
- **Logistics & Payment:** Coordinates delivery locations using local landmarks and confirms payment methods like Mobile Money (MoMo).
- **Mastra Framework:** Built using modern TypeScript practices, leveraging Mastra's tools, agents, workflows, and memory modules.

## Getting Started

1. **Install dependencies:**
   Ensure you have Node.js `>=22.13.0` installed.
   ```shell
   npm install
   ```

2. **Environment Variables:**
   Copy the `.env.example` file to `.env` and configure your necessary API keys (e.g., model provider keys).
   ```shell
   cp .env.example .env
   ```

3. **Start the development server:**
   ```shell
   npm run dev
   ```

Open [http://localhost:4111](http://localhost:4111) in your browser to access Mastra Studio. It provides an interactive UI for building and testing your agents, along with a REST API that exposes your Mastra application as a local service.

## Project Structure

- `src/mastra/agents/sales-agent.ts`: The core "Akwaba Concierge" agent logic and instructions.
- `src/mastra/tools/`: Custom tools used by the agent (e.g., menu checking, order finalization).

## Deployment

To build a production-ready server, run:
```shell
npm run build
```

Learn more in the [Mastra platform documentation](https://mastra.ai/docs/).