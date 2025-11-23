import { createAgent, runTask } from "./main.ts";

const agent = await createAgent();
const port = 3000;

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

Deno.serve({ port }, async (req: Request) => {
  // CORS
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }

  const url = new URL(req.url);

  //  index.html
  if (url.pathname === "/" && req.method === "GET") {
    try {
      const html = await Deno.readTextFile("./index.html");
      return new Response(html, {
        headers: {
          "Content-Type": "text/html",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (err) {
      return new Response("index.html not found", { status: 404 });
    }
  }

  // /api/research
  if (url.pathname === "/api/research" && req.method === "POST") {
    try {
      const { prompt } = await req.json();

      if (!prompt) {
        return new Response(JSON.stringify({ error: "No prompt provided" }), {
          status: 400,
          headers: { "Content-Type": "application/json" },
        });
      }

      const response = await runTask(agent, prompt);
      return new Response(JSON.stringify({ response }), {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      });
    } catch (err) {
      console.error("Error in /api/research:", err);
      return new Response(
        JSON.stringify({ error: String(err.message || err) }),
        {
          status: 500,
          headers: { "Content-Type": "application/json" },
        }
      );
    }
  }

  return new Response("Not Found", { status: 404 });
});

console.log(`Research Agent API running on http://localhost:${port}`);
