import "server-only";
import { tool, type PrepareStepResult } from "ai";
import {
  FABRIC_GUIDANCE_ERROR_MESSAGE,
  fabricGuidanceInputSchema,
  fabricGuidanceOutputSchema,
} from "./fabric-guidance";
import { findFabricMatches } from "./fabric-reference";
import {
  CATALOGUE_LOOKUP_ERROR_MESSAGE,
  catalogueLookupInputSchema,
  catalogueLookupOutputSchema,
} from "./catalogue-recommendations";
import { findCatalogueMatches } from "./catalogue-search";
import { getDevScenario } from "./dev-scenarios";

export class FabricGuidanceError extends Error {
  constructor() {
    super(FABRIC_GUIDANCE_ERROR_MESSAGE);
    this.name = "FabricGuidanceError";
  }
}

export class CatalogueLookupError extends Error {
  constructor() {
    super(CATALOGUE_LOOKUP_ERROR_MESSAGE);
    this.name = "CatalogueLookupError";
  }
}

export function isFabricGuidanceFailureTestEnabled() {
  return process.env.NODE_ENV === "development" &&
    process.env.FABRIC_GUIDANCE_TEST_FAILURE === "1";
}

// A new tool set belongs to one HTTP request; never share its budget globally.
export function createAdvisorTools() {
  let executions = 0;
  const consumeExecution = (error: Error) => {
    // Both lookup tools share one request-scoped budget, including parallel calls.
    if (executions++ >= 1) throw error;
  };
  return {
    findFabricGuidance: tool({
      description: "Find general fabric-category guidance from a curated local reference. Use only when the customer has supplied occasion, climate, and main priority. Ask about missing preferences first. This does not search store stock, products, prices, or orders.",
      inputSchema: fabricGuidanceInputSchema,
      outputSchema: fabricGuidanceOutputSchema,
      execute: async (input, { abortSignal }) => {
        // Check cancellation before the budget/error path so Stop is not a failure.
        abortSignal?.throwIfAborted();
        consumeExecution(new FabricGuidanceError());
        try {
          const validatedInput = fabricGuidanceInputSchema.parse(input);
          if (isFabricGuidanceFailureTestEnabled() || getDevScenario() === "tool-failure") throw new FabricGuidanceError();
          const output = findFabricMatches(validatedInput); // Output is runtime-validated.
          if (getDevScenario() === "malformed-tool") fabricGuidanceOutputSchema.parse({ ...output, suggestions: [{ name: "" }] });
          abortSignal?.throwIfAborted();
          return output;
        } catch {
          abortSignal?.throwIfAborted();
          // Do not forward schema issues, stack traces, or implementation details.
          throw new FabricGuidanceError();
        }
      },
    }),
    findCatalogueProducts: tool({
      description: "Search the existing catalogue for up to three actual matching products. Use a concise query based on the customer's stated preferences and an optional category only when specified. This returns catalogue descriptions, not confirmed composition, prices, images, stock, or availability.",
      inputSchema: catalogueLookupInputSchema,
      outputSchema: catalogueLookupOutputSchema,
      execute: async (input, { abortSignal }) => {
        abortSignal?.throwIfAborted();
        consumeExecution(new CatalogueLookupError());
        try {
          const validatedInput = catalogueLookupInputSchema.parse(input);
          const output = findCatalogueMatches(validatedInput);
          if (getDevScenario() === "catalogue-malformed") {
            catalogueLookupOutputSchema.parse({
              ...output,
              matches: output.matches.map((match, index) => index === 0 ? { ...match, price: 500 } : match),
            });
          }
          abortSignal?.throwIfAborted();
          return output;
        } catch {
          abortSignal?.throwIfAborted();
          throw new CatalogueLookupError();
        }
      },
    }),
  };
}

export type AdvisorToolSet = ReturnType<typeof createAdvisorTools>;

export function prepareAdvisorToolStep({ stepNumber }: { stepNumber: number }): PrepareStepResult<AdvisorToolSet> {
  // The second step can explain a result/failure but cannot request more tools.
  if (stepNumber > 0) return { toolChoice: "none", activeTools: [] };
  if (isFabricGuidanceFailureTestEnabled()) {
    return { toolChoice: { type: "tool", toolName: "findFabricGuidance" } };
  }
  if (["catalogue-match", "catalogue-no-match", "catalogue-malformed"].includes(getDevScenario() ?? "")) {
    return { toolChoice: { type: "tool", toolName: "findCatalogueProducts" } };
  }
}
