// src/tools/receipe-tool.ts
import { createTool } from '@mastra/core/tools';
import { google } from '@ai-sdk/google';
import { generateText } from 'ai';
import { z } from 'zod';

export const recipeTool = createTool({
  id: 'generate-recipe',
  description: 'Generate a cooking recipe based on a dish name',
  inputSchema: z.object({
    dishName: z.string().describe('Name of the dish to generate a recipe for'),
  }),
  outputSchema: z.object({
    recipe: z.string(),
  }),
  execute: async ({ context }) => {
    const dishName = context.dishName;
    if (!dishName) throw new Error('Dish name is required');

    const prompt = `Provide a detailed step-by-step recipe for "${dishName}" only 100 words. Include:
- Complete ingredients list with measurements
- Preparation time and cooking time
- Step-by-step cooking instructions
- Serving suggestions and tips`;

    try {
      const { text } = await generateText({
        model: google('gemini-2.5-flash'),
        prompt: prompt,
        temperature: 0.2,
      });

      return { recipe: text };
    } catch (error: any) {
      throw new Error(`Failed to generate recipe: ${error?.message ?? String(error)}`);
    }
  },
});
