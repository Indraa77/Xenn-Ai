export const config = { maxDuration: 60 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const token = process.env.CF_API_TOKEN;
  const account = process.env.CF_ACCOUNT_ID;
  if (!token || !account) return res.status(503).json({ error: "CF_API_TOKEN atau CF_ACCOUNT_ID belum dipasang di Vercel." });

  const prompt = String(req.body?.prompt ?? "").trim().slice(0, 2000);
  if (!prompt) return res.status(400).json({ error: "Tulis dulu mau gambar apa." });

  try {
    const r = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, steps: 4 })
      }
    );
    const data = await r.json().catch(() => null);
    const image = data?.result?.image;
    if (!r.ok || !image) {
      console.error("Cloudflare error:", data);
      return res.status(r.ok ? 502 : r.status).json({ error: data?.errors?.[0]?.message || "Gagal bikin gambar." });
    }
    return res.status(200).json({ image });
  } catch (error) {
    console.error("Image error:", error);
    return res.status(500).json({ error: "Terjadi kesalahan pada server." });
  }
}
