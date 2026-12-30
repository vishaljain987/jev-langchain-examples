import { ChatOpenAI } from "@langchain/openai";

const llm = new ChatOpenAI({ model: "gpt-6-luna" });
const response = await llm.invoke("what is the name of this gpt model?");
console.log(response.content);