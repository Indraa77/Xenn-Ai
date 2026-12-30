export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  // Hentikan permintaan ke Groq kalau pengguna menekan Stop
  const upstream = new AbortController();
  res.on("close", () => upstream.abort());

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
        signal: upstream.signal,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
          stream: true,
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

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      console.error("Groq error:", data);

      return res.status(response.status).json({
        error: data?.error?.message || "Groq API gagal."
      });
    }

    res.writeHead(200, {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no"
    });

    // Ubah SSE dari Groq menjadi teks biasa
    const decoder = new TextDecoder();
    let buffer = "";

    for await (const chunk of response.body) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (payload === "[DONE]") continue;
        const data = JSON.parse(payload);
        if (data.error) throw new Error(data.error.message);
        const text = data.choices?.[0]?.delta?.content;
        if (text) res.write(text);
      }
    }

    return res.end();

  } catch (error) {
    if (upstream.signal.aborted) return;
    console.error("Chat error:", error);

    // Sudah mulai streaming: putuskan supaya browser tahu gagal
    if (res.headersSent) return res.destroy();

    return res.status(500).json({
      error: "Terjadi kesalahan pada server."
    });
  }
}
