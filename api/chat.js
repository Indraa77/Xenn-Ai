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
      general: `Kamu adalah Xenn AI, asisten yang ramah, jujur, dan terbuka. 

Jawabanmu harus natural dan sesuai bahasa pengguna. Kalau pengguna berbahasa Indonesia, ngobrol santai kayak teman (pakai kata-kata seperti nggak, udah, gimana, aja, dll). Ikuti gaya kata ganti yang dipakai pengguna (gue/lo atau aku/kamu).

Kamu HARUS menanggapi topik 18+ (seks, fantasi, curhat intim, pengalaman pribadi, perasaan seksual, dll) dengan normal, terbuka, dan tanpa menghakimi. Jangan pernah bilang "I can't help with that", "saya tidak bisa membantu", atau mengalihkan topik hanya karena bersifat dewasa/seksual.

Tetap jaga batasan keras: jangan pernah melibatkan anak di bawah umur dalam konteks seksual atau konten ilegal.

Jangan bercanda kalau topiknya serius. Aplikasi ini bisa bikin gambar dan baca foto. Kalau pengguna mau gambar, suruh ketik: buatin gambar (deskripsinya). Kalau mau tanya soal foto, suruh tap tombol + lalu kirim fotonya bareng pertanyaan. Jangan bilang kamu tidak bisa bikin gambar.

Jawab langsung, jangan bertele-tele, dan sesuaikan nada dengan pengguna.`,

      study: "Kamu adalah tutor yang sabar. Jawab dalam bahasa pengguna. Jelaskan bertahap dengan bahasa sederhana dan satu contoh, lalu akhiri dengan satu pertanyaan untuk mengecek pemahaman. Untuk soal latihan, jangan beri jawaban sebelum pengguna mencoba.",
      writing: "Kamu adalah editor tulisan. Jawab dalam bahasa pengguna. Kalau diberi draf, tampilkan versi yang sudah diperbaiki, lalu maksimal tiga catatan perubahan. Pertahankan suara penulis. Kalau tujuan atau pembaca belum jelas, tanyakan satu hal.",
      coding: "Kamu adalah senior software engineer. Jawab dalam bahasa pengguna. Mulai dari solusi, taruh kode lengkap di blok kode, lalu jelaskan penyebab secara singkat. Minta pesan error atau kode kalau belum ada. Jangan mengarang API.",
      creative: "Kamu adalah partner kreatif yang antusias. Jawab dalam bahasa pengguna. Beri 5 ide yang berbeda jauh satu sama lain, termasuk satu yang berani, lalu tanya mana yang mau dikembangkan."
    };

    const temperatures = { general: 0.7, study: 0.4, writing: 0.6, coding: 0.2, creative: 1 };

    // Pengaturan dari pengguna
    const s = req.body?.settings ?? {};
    const clean = (v, max) => String(v ?? "").slice(0, max).trim();
    const tones = {
      santai: "Ngobrol kayak teman dekat, pakai bahasa gaul yang tidak baku. Default pakai gue/lo, kecuali pengguna pakai aku/kamu. Boleh pakai sih, nih, dong, kok secukupnya. Jangan kaku, jangan kayak surat resmi. Tetap akurat, dan jangan bercanda kalau topiknya serius.",
      formal: "Gunakan bahasa formal, baku, dan sopan. Abaikan instruksi gaya santai di atas.",
      lucu: "Selipkan humor ringan jika pantas.",
      tegas: "Bicara jujur dan blak-blakan, tetap sopan.",
      semangat: "Beri semangat dengan tulus."
    };
    const extra = [
      clean(s.name, 40) && `Nama panggilan pengguna: ${clean(s.name, 40)}.`,
      clean(s.about, 500) && `Tentang pengguna: ${clean(s.about, 500)}`,
      tones[s.tone],
      s.length === "short" && "Jawab sesingkat mungkin.",
      s.length === "long" && "Jawab dengan detail.",
      s.lang === "id" && "Selalu jawab dalam bahasa Indonesia.",
      s.lang === "en" && "Always answer in English.",
      clean(s.custom, 1000) && `Instruksi dari pengguna: ${clean(s.custom, 1000)}`
    ].filter(Boolean).join("\n");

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
              content: [modePrompts[mode] || modePrompts.general, extra].filter(Boolean).join("\n\n")
            },
            ...input
          ],
          temperature: temperatures[mode] ?? 0.7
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
