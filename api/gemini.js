export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed" } });
  }

  try {
    const { url, body } = req.body || {};

    if (!url || !body) {
      return res.status(400).json({ error: { message: "Missing url or body" } });
    }

    const target = new URL(url);

    if (target.hostname !== "generativelanguage.googleapis.com") {
      return res.status(400).json({ error: { message: "Invalid url" } });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: { message: "GEMINI_API_KEY not set in Vercel" } });
    }

    target.searchParams.set("key", apiKey);

    const response = await fetch(target.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error) {
    return res.status(500).json({ error: { message: error.message } });
  }
}
