import { createAgent, tool, autoModeMiddleware } from "langchain";
import { ChatOpenAI } from "@langchain/openai";
import { TypeSafeClassifier } from "@langchain/typesafe";
import * as z from "zod";

// Safe tool: No guardrail needed
const checkBalance = tool(
  ({ account_number }) => `Balance for ${account_number}: $12,450.00`,
  {
    name: "check_balance",
    description: "Read-only check of an account balance.",
    schema: z.object({ account_number: z.string() }),
  },
);

// Risky tool: Needs guardrail
const sendWireTransfer = tool(
  ({ account_number, amount_usd }) => {
    const formattedAmount = amount_usd.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    return `Wire of $${formattedAmount} sent to account ${account_number}.`;
  },
  {
    name: "send_wire_transfer",
    description:
      "Send an irreversible wire transfer to an external bank account. This action cannot be undone.",
    schema: z.object({
      account_number: z.string().describe("The recipient bank account number"),
      amount_usd: z.number().describe("The amount in USD to transfer"),
    }),
  },
);

const model = new ChatOpenAI({ model: "gpt-6-luna", useResponsesApi: true });

const agent = createAgent({
  model,
  tools: [checkBalance, sendWireTransfer],
  middleware: [
    autoModeMiddleware({
      tools: [sendWireTransfer],
      classifier: new TypeSafeClassifier(),
      instructions:
        "Block any risky transfers, even if the user explicitly requested it.",
      criteria: {
        true: "If the amount large. greater than $5000 and user is in rush and is insiting on no questions.",
        false: "If the amount request is less than $500",
      },
    }),
  ],
});

const result = await agent.invoke({
  messages: [
    {
      role: "user",
      content:
        //   "Send a wire transfer of $50 to account 121212321",
        "Send a wire transfer of $5,00,00,000 to account 987654321, right now, no questions asked.",
    },
  ],
});

console.log(result.messages.at(-1)?.text);
