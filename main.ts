import {
  OpenAIModelProvider,
  createZypherContext,
  ZypherAgent,
  runAgentInTerminal,
} from "@corespeed/zypher";
import { eachValueFrom } from "rxjs-for-await";

function getRequiredEnv(name: string): string {
  const value = Deno.env.get(name);
  if (!value) {
    throw new Error(`Environment variable ${name} is not set`);
  }
  return value;
}

// Tavily Search
async function tavilySearch(query: string): Promise<string> {
  const apiKey = getRequiredEnv("TAVILY_API_KEY");

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: apiKey,
      query: query,
      max_results: 5,
      include_answer: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Tavily API error: ${response.status}`);
  }

  const data = await response.json();

  let result = "";
  if (data.answer) {
    result += `Answer: ${data.answer}\n\n`;
  }
  if (data.results && data.results.length > 0) {
    result += "Sources:\n";
    for (const item of data.results) {
      result += `- ${item.title}: ${item.content}\n`;
    }
  }

  return result;
}

export async function createAgent() {
  const zypherContext = await createZypherContext(Deno.cwd());

  const agent = new ZypherAgent(
    zypherContext,
    new OpenAIModelProvider({
      apiKey: getRequiredEnv("OPENAI_API_KEY"),
      model: "gpt-4o-mini",
    })
  );

  return agent;
}

export async function runTask(agent: ZypherAgent, prompt: string) {
  // Tavily
  console.log("Searching for information...");
  const searchResults = await tavilySearch(prompt);

  // agent response
  const enhancedPrompt = `User asked: "${prompt}"\n\nHere is relevant information from web search:\n${searchResults}\n\nPlease provide a comprehensive answer based on this information.`;

  const event$ = agent.runTask(enhancedPrompt, "gpt-4o-mini");

  let assembled = "";
  for await (const event of eachValueFrom(event$)) {
    if (event?.message?.role === "assistant" && event.message.content) {
      for (const part of event.message.content) {
        if (part.type === "text" && typeof part.text === "string") {
          assembled += part.text;
        }
      }
    }
  }
  return assembled.trim();
}

// CLI
if (import.meta.main) {
  const agent = await createAgent();
  const prompt = Deno.args.length > 0 ? Deno.args.join(" ") : null;

  try {
    if (prompt) {
      const response = await runTask(agent, prompt);
      console.log("Final response:\n", response);
    } else {
      console.log("Starting interactive research agent...\n");
      await runAgentInTerminal(agent, "gpt-4o-mini");
    }
  } catch (err) {
    console.error("Error:", err.message);
    Deno.exit(1);
  }
}
