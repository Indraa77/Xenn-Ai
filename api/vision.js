export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { image, question } = req.body ?? {};
  if (!process.env.BW_API_KEY) return res.status(503).json({ error: "BW_API_KEY belum dipasang." });
  if (!String(image).startsWith("data:image/")) return res.status(400).json({ error: "Fotonya nggak kebaca." });

  try {
    const r = await fetch("https://router.bangunweb.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.BW_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.BW_MODEL || "gpt-6.2-sol",
        messages: [
          { role: "system", content: "Jawab dalam bahasa pengguna, santai dan singkat." },
          { role: "user", content: [
            { type: "text", text: String(question || "Ini foto apa?").slice(0, 4000) },
            { type: "image_url", image_url: { url: image } }
          ] }
        ]
      })
    });
    const data = await r.json().catch(() => null);
    const answer = data?.choices?.[0]?.message?.content?.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
    if (!r.ok || !answer) return res.status(r.ok ? 502 : r.status).json({ error: data?.error?.message || "Gagal baca foto." });
    return res.status(200).json({ answer });
  } catch {
    return res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
}
