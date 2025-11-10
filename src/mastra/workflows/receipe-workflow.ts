import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';

// Schema for the recipe output
const recipeSchema = z.object({
  recipe: z.string(),
});

// Step 1: Generate recipe using the recipeTool
const generateRecipeStep = createStep({
  id: 'generate-recipe-step',
  description: 'Generates a detailed recipe for a given dish name',
  inputSchema: z.object({
    dishName: z.string().describe('Name of the dish to generate recipe for'),
  }),
  outputSchema: recipeSchema,
  execute: async ({ inputData, mastra }) => {
    const dishName = inputData.dishName;
    
    if (!dishName) {
      throw new Error('Dish name not provided');
    }

    const agent = mastra?.getAgent('recipeAgent');
    if (!agent) {
      throw new Error('Recipe agent not found');
    }

    const prompt = `Provide a detailed recipe for the dish: "${dishName}". Include:
- Ingredients list with measurements
- Step-by-step cooking instructions
- Cooking and preparation time
- Serving tips or variations`;

    const response = await agent.generate(prompt);

    return { recipe: response.text };
  },
});

// Create workflow
export const recipeWorkflow = createWorkflow({
  id: 'recipe-workflow',
  inputSchema: z.object({
    dishName: z.string().describe('The dish name to generate recipe for'),
  }),
  outputSchema: recipeSchema,
})
  .then(generateRecipeStep)
  .commit();
