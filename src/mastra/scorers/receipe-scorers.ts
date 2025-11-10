import { z } from 'zod';
import { createToolCallAccuracyScorerCode } from '@mastra/evals/scorers/code';
import { createCompletenessScorer } from '@mastra/evals/scorers/code';
import { createScorer } from '@mastra/core/scores';

// Checks if the correct tool (recipeTool) was called
export const toolCallAppropriatenessScorer = createToolCallAccuracyScorerCode({
  expectedTool: 'recipeTool',
  strictMode: false,
});

// Checks if the recipe output is complete (all steps present)
export const completenessScorer = createCompletenessScorer();

// Custom LLM-judged scorer: evaluates if recipe uses all ingredients properly
export const ingredientsUsageScorer = createScorer({
  name: 'Ingredients Usage',
  description: 'Evaluates whether all provided ingredients are included correctly in the recipe',
  type: 'agent',
  judge: {
    model: 'openai/gpt-4o-mini',
    instructions:
      'You are an expert cooking evaluator. Check whether the assistant generated a recipe that uses all the ingredients listed by the user. ' +
      'Provide a JSON response following the schema.',
  },
})
  .preprocess(({ run }) => {
    const userText = (run.input?.inputMessages?.[0]?.content as string) || '';
    const assistantText = (run.output?.[0]?.content as string) || '';
    return { userText, assistantText };
  })
  .analyze({
    description: 'Check ingredient inclusion in recipe',
    outputSchema: z.object({
      allIngredientsUsed: z.boolean(),
      missingIngredients: z.array(z.string()).default([]),
      confidence: z.number().min(0).max(1).default(1),
      explanation: z.string().default(''),
    }),
    createPrompt: ({ results }) => `
      You are evaluating a cooking assistant's recipe.
      User ingredients:
      """
      ${results.preprocessStepResult.userText}
      """
      Generated recipe:
      """
      ${results.preprocessStepResult.assistantText}
      """
      Tasks:
      1) Check if all ingredients are used.
      2) List any missing ingredients.
      Return JSON with fields:
      {
        "allIngredientsUsed": boolean,
        "missingIngredients": string[],
        "confidence": number, // 0-1
        "explanation": string
      }
    `,
  })
  .generateScore(({ results }) => {
    const r = (results as any)?.analyzeStepResult || {};
    return r.allIngredientsUsed ? 1 : 0.5; // simple scoring
  })
  .generateReason(({ results, score }) => {
    const r = (results as any)?.analyzeStepResult || {};
    return `Ingredients usage scoring: allIngredientsUsed=${r.allIngredientsUsed}, missing=${r.missingIngredients.join(
      ', '
    )}. Score=${score}. ${r.explanation ?? ''}`;
  });

// Export all scorers
export const scorers = {
  toolCallAppropriatenessScorer,
  completenessScorer,
  ingredientsUsageScorer,
};
