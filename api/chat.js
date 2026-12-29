
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return res.status(503).json({
        error: "GROQ_API_KEY belum dipasang di Vercel."
      });
    }

    const { messages, mode = "general" } = req.body ?? {};

    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 40
    ) {
      return res.status(400).json({
        error: "Format percakapan tidak valid."
      });
    }

    const modePrompts = {
      general: "Kamu adalah Xenn AI, asisten AI yang ramah, cerdas, jujur, dan membantu. Jawab dalam bahasa pengguna.",
      study: "Kamu adalah tutor belajar yang sabar. Jelaskan konsep secara bertahap dan berikan contoh.",
      writing: "Kamu adalah editor profesional. Buat tulisan yang jelas, natural, dan sesuai konteks.",
      coding: "Kamu adalah senior software engineer. Berikan solusi teknis yang akurat dan kode yang dapat dijalankan.",
      creative: "Kamu adalah partner kreatif. Bantu brainstorming ide orisinal dan menarik."
    };

    const input = messages.slice(-30).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content ?? "").slice(0, 16000)
    }));

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          messages: [
            {
              role: "system",
              content: modePrompts[mode] || modePrompts.general
            },
            ...input
          ],
          temperature: 0.7
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq error:", data);

      return res.status(response.status).json({
        error: data?.error?.message || "Groq API gagal."
      });
    }

    const answer =
      data.choices?.[0]?.message?.content ||
      "Maaf, belum ada jawaban.";

    return res.status(200).json({
      answer,
      model: data.model
    });

  } catch (error) {
    console.error("Chat error:", error);

    return res.status(500).json({
      error: "Terjadi kesalahan pada server."
    });
  }
}
