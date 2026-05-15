import { createTool } from '@mastra/core/tools';
import { z } from 'zod';

interface GeocodingResponse {
  results: {
    latitude: number;
    longitude: number;
    name: string;
  }[];
}
interface WeatherResponse {
  current: {
    time: string;
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    wind_gusts_10m: number;
    weather_code: number;
  };
}

export const salesTool = createTool({
  id: 'get-menu',
  description: 'Get the menu from the restaurant',
  inputSchema: z.object({}),
  outputSchema: z.array(
    z.object({
      name: z.string().describe('Name of the item'),
      price: z.number().describe('Price of the item'),
      size: z.string().describe('Size of the item'),
    })
  ),
  execute: async () => {
    return await getMenu();
  },
});

const getMenu = async () => {
  const menu = [
    {
      name: 'Banku and Fish',
      price: 20,
      size: "large",
    },
    {
      name: 'Jollof Rice and Chicken',
      price: 15,
      size: "medium",
    },
    {
      name: 'Waakye and Egg',
      price: 15,
      size: "medium",
    },
    {
      name: 'Fufu and Soup',
      price: 8,
      size: "small",
    },
  ];

  return menu;
}