import { Agent } from '@mastra/core/agent';
import { google } from '@ai-sdk/google';
import { recipeTool } from '../tools/receipe-tool.js';
// import { scorers } from '../scorers/receipe-scorers.js';

export const recipeAgent = new Agent({
  name: 'Cooking Recipe Agent',
  instructions: `
      You are a helpful cooking assistant that provides detailed recipes for any dish name provided by the user.

      Your primary function is to create recipes using the recipeTool. When responding:
      - Always ask for a dish name if none is provided
      - Provide step-by-step cooking instructions
      - Include ingredients list, preparation steps, and cooking time
      - Suggest serving tips or optional variations if possible
      - Keep responses clear, structured, and easy to follow
      - If the user asks for substitutions or alternatives, provide them
      - Focus on helping the user cook the dish efficiently and successfully

      Use the recipeTool to generate recipes based on the dish name.

      Schema for output of recipeTool: 
      Incredients needed , preparation steps, cooking time, serving tips
  `,
  model: google('gemini-2.5-flash'),
  tools: { recipeTool },
  // scorers: {
  //   toolCallAppropriateness: {
  //     scorer: scorers.toolCallAppropriatenessScorer,
  //     sampling: { type: 'ratio', rate: 1 },
  //   },
  //   completeness: {
  //     scorer: scorers.completenessScorer,
  //     sampling: { type: 'ratio', rate: 1 },
  //   },
  //   ingredientsUsage: {
  //     scorer: scorers.ingredientsUsageScorer,
  //     sampling: { type: 'ratio', rate: 1 },
  //   },
  // },
});