
export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const configured = Boolean(process.env.GROQ_API_KEY);

  return res.status(200).json({
    configured,
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    provider: "Groq",
    status: configured ? "connected" : "missing_api_key"
  });
}
