export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message, prompt, history } = req.body || {};
    const userText = message || prompt;

    if (!userText) {
      return res.status(400).json({ error: "No message provided" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "GEMINI_API_KEY not set in Vercel" });
    }

    const contents = [];

    if (Array.isArray(history)) {
      for (const item of history) {
        if (item?.text) {
          contents.push({
            role: item.role === "model" ? "model" : "user",
            parts: [{ text: item.text }],
          });
        }
      }
    }

    contents.push({
      role: "user",
      parts: [{ text: userText }],
    });

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: "You are SHALEX AI, a helpful assistant. Reply clearly and friendly." }],
          },
          contents,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ error: data?.error?.message || "Gemini error" });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "No response";

    return res.status(200).json({ reply, text: reply });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
