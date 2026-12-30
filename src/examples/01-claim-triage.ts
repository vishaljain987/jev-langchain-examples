/**
 * Claim triage: the same three questions answered by an LLM
 * (structured output) and by Jev, with the latency of each.
 */

import { ChatOpenAI } from "@langchain/openai";
import { TypeSafeClassifier } from "@langchain/typesafe";
import z from "zod";
import { timed } from "../utils/timed.ts";

const claim =
  "Customer reports their car was rear-ended at a red light yesterday. " +
  "Police report filed. Requesting repair estimate coverage of $2,800.";

//   ----- LLM Setup -----
const ClaimTriage = z.object({
  fraudRisk: z
    .boolean()
    .describe(
      "True if the claim shows signs of being fraudulent or exaggerated",
    ),
  claimType: z
    .enum(["auto", "property", "health"])
    .describe("Which policy line this claim belongs to"),
  severity: z
    .enum(["minor", "moderate", "major"])
    .describe("How severe the claimed loss is"),
});

const llm = new ChatOpenAI({ model: "gpt-6-luna" }).withStructuredOutput(
  ClaimTriage,
);

const prompt = `Analyze this insurance claim: fraudRisk (true/false), 
claimType (auto/property/health), severity (minor/moderate/major).
Claim: ${claim}`;

//  ----- JEV Setup -----
const classifier = new TypeSafeClassifier();

const severityLevels = [
  "Minor, under $1,000.",
  "Moderate, $1,000-$10,000.",
  "Major, over $10,000.",
];

// ----- Run both -----
const llmRun = await timed("LLM", () => llm.invoke(prompt));

const jevRun = await timed("Jev", () =>
  classifier.invoke({
    state: claim,
    questions: {
      fraudRisk: {
        type: "noul",
        instructions:
          "Does this claim show signs of being fraudulent or exaggerated?",
      },
      claimType: {
        type: "choice",
        instructions: "Which policy line does this claim belong to?",
        criteria: {
          auto: "Vehicle collisions, accidents, and auto damage.",
          property: "Home, theft, fire, or property damage.",
          health: "Medical treatment or injury-related claims.",
        },
      },
      severity: {
        type: "score",
        instructions: "How severe is the claimed loss?",
        criteria: severityLevels,
      },
    },
  }),
);

// --- Report ---

const { fraudRisk } = jevRun.result.nouls;
const { claimType } = jevRun.result.choices;
const { severity } = jevRun.result.scores;

const percent = (value: number) => `${(value * 100).toFixed(0)}%`;
const row = (label: string, value: string) =>
  console.log(`${label.padEnd(16)} ${value}`);
const divider = "=".repeat(40);

const distribution = Object.entries(claimType.probabilities)
  .map(([label, probability]) => `${label}=${percent(probability)}`)
  .join(", ");

console.log("\nClaim Triage Result");
console.log(divider);
row("Fraud risk:", percent(fraudRisk.noul));
row(
  "Claim type:",
  `${claimType.choice}  (confidence ${percent(claimType.confidence)})`,
);
row("  distribution:", distribution);
row(
  "Severity:",
  `${severity.score.toFixed(2)}  (${severityLevels[Math.round(severity.score)]})`,
);
console.log(divider);

console.log(`Jev was ${(llmRun.ms / jevRun.ms).toFixed(1)}x faster`);
