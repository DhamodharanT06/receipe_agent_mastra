import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { recipeWorkflow } from './workflows/receipe-workflow.js';
import { recipeAgent } from './agents/receipe-agent.js';
// import { toolCallAppropriatenessScorer, completenessScorer, ingredientsUsageScorer } from './scorers/receipe-scorers.js';

export const mastra = new Mastra({
  workflows: { recipeWorkflow },
  agents: { recipeAgent },
  // scorers: {
  //   toolCallAppropriatenessScorer,
  //   completenessScorer,
  //   ingredientsUsageScorer,
  // },
  // No memory / persistent storage used — omit the property instead of setting undefined
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  telemetry: {
    enabled: false, // optional, deprecated
  },
  observability: {
    default: { enabled: true }, // for workflow/agent observability
  },
});
