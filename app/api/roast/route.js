export async function POST(req) {
  try {
    const { url, type } = await req.json();

    const isInsights = type === "insights";

    const prompt = isInsights
      ? `You are SKY, a sarcastic but helpful UI/UX critic. The user already got your roast of ${url}. Now give:

🧠 Insight:
[One sharp design insight — what's actually broken and why it matters]

🛠 Fix:
[One concrete actionable fix the developer can apply right now]

💡 Idea:
[One bold creative idea to make the site stand out]

Rules:
- NO markdown (no ###, **, ---)
- Keep each section to 1-2 sentences
- Be direct and useful`
      : `You are SKY, a sarcastic but helpful UI/UX critic. Review this website: ${url}

Give ONLY the roast. Nothing else.

🔥 Roast:
[2-3 sentences. Witty, slightly savage, to the point]

Rules:
- NO markdown (no ###, **, ---)
- No insight, no fix, no idea — just the roast`;

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openrouter/auto",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content ?? "Even I couldn't roast this. That's concerning.";

    return Response.json({ text });
  } catch (error) {
    console.error("ERROR:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}