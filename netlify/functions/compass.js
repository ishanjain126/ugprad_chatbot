// Netlify serverless function: secure proxy to the Anthropic Messages API.
// The API key lives ONLY here, read from the ANTHROPIC_API_KEY environment
// variable you set in the Netlify dashboard — never in the repo or the browser.
//
// Endpoint: /.netlify/functions/compass  (the frontend calls /api/compass,
// which is redirected here by netlify.toml).

export default async (req) => {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json",
  };
  if (req.method === "OPTIONS") return new Response("", { status: 200, headers: cors });
  if (req.method !== "POST")
    return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: cors });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key)
    return new Response(JSON.stringify({ error: "Server is missing ANTHROPIC_API_KEY" }), { status: 500, headers: cors });

  try {
    const { system, messages } = await req.json();
    if (!Array.isArray(messages))
      return new Response(JSON.stringify({ error: "messages[] required" }), { status: 400, headers: cors });

    // Lightweight abuse guard: cap conversation length and payload size.
    if (messages.length > 40)
      return new Response(JSON.stringify({ error: "Conversation too long" }), { status: 400, headers: cors });
    if (JSON.stringify(messages).length > 6_000_000)
      return new Response(JSON.stringify({ error: "Payload too large" }), { status: 413, headers: cors });

    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        system,
        messages,
      }),
    });

    const data = await upstream.text();
    return new Response(data, { status: upstream.status, headers: cors });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: "Upstream error", detail: String((err && err.message) || err) }),
      { status: 502, headers: cors }
    );
  }
};
