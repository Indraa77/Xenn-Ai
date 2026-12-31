export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(503).json({ error: "OPENAI_API_KEY belum dipasang di Vercel." });

  const prompt = String(req.body?.prompt ?? "").trim().slice(0, 2000);
  if (!prompt) return res.status(400).json({ error: "Tulis dulu mau gambar apa." });

  try {
    const r = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-2.6-flare",
        prompt,
        size: "1024x1024",
        output_format: "jpeg",
        output_compression: 85
      })
    });
    const data = await r.json().catch(() => null);
    const image = data?.data?.[0]?.b64_json;
    if (!r.ok || !image) {
      console.error("OpenAI error:", data);
      return res.status(r.ok ? 502 : r.status).json({ error: data?.error?.message || "Gagal bikin gambar." });
    }
    return res.status(200).json({ image });
  } catch (error) {
    console.error("Image error:", error);
    return res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
}
