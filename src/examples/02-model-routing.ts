import { createAgent, modelRouterMiddleware } from "langchain";
import { TypeSafeClassifier } from "@langchain/typesafe";

const router = modelRouterMiddleware({
  classifier: new TypeSafeClassifier(),
  choices: {
    fast: {
      model: "openai:gpt-6-luna",
      criteria:
        "simple questions that can be answered using parametric knowledge",
    },
    powerful: {
      model: "openai:gpt-6.2-sol",
      criteria:
        "anything involving customer info, frustration or financial risk",
    },
  },
  instructions:
    "Choose the least costly model that can resolve the ticket safely and correctly.",
});

const agent = createAgent({
  model: "openai:gpt-6-luna",
  middleware: [router],
});

const result = await agent.invoke({
  messages: [
    {
      role: "user",
      content: "how many seconds are there in a minute",
      // "My order #A-4821 says delivered but I never received it, and this is the " +
      // "third time this month. I want a refund and I'm considering canceling my subscription.",
    },
  ],
});

const route = result.modelRoute;
const reply = result.messages.at(-1)?.content;
const divider = "=".repeat(50);

console.log("Support Ticket Result");
console.log(divider);
console.log(
  `${"Routed to:".padEnd(12)} ${route?.choice}  (confidence ${((route?.confidence ?? 0) * 100).toFixed(0)}%)`,
);
console.log(divider);
console.log("Agent response:\n");
console.log(reply);
