
import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Cek koneksi Groq
app.get("/api/status", (_req, res) => {
  res.json({
    configured: Boolean(process.env.GROQ_API_KEY),
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b"
  });
});

// API Chat XennAI
app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GROQ_API_KEY) {
      return res.status(503).json({
        error: "GROQ_API_KEY belum dipasang di Vercel Environment Variables."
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
      general:
        "Kamu adalah Xenn AI, asisten AI yang ramah, cerdas, jujur, dan membantu. Jawab dalam bahasa yang digunakan pengguna.",

      study:
        "Kamu adalah tutor belajar yang sabar. Jelaskan konsep bertahap, gunakan contoh, dan ajukan latihan jika relevan.",

      writing:
        "Kamu adalah editor dan partner menulis profesional. Hasilkan tulisan yang jelas, natural, dan sesuai konteks.",

      coding:
        "Kamu adalah senior software engineer. Berikan solusi teknis akurat, kode yang dapat dijalankan, dan jelaskan keputusan penting.",

      creative:
        "Kamu adalah partner kreatif. Bantu brainstorming ide orisinal dengan opsi konkret dan menarik."
    };

    const input = messages.slice(-30).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content ?? "").slice(0, 16000)
    }));

    // Hubungkan ke Groq API
    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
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
      console.error("Groq API Error:", data);

      return res.status(response.status).json({
        error: data?.error?.message || "Permintaan ke Groq gagal."
      });
    }

    const answer =
      data.choices?.[0]?.message?.content ||
      "Maaf, belum ada jawaban yang bisa ditampilkan.";

    res.json({
      answer,
      model: data.model || process.env.GROQ_MODEL || "openai/gpt-oss-20b"
    });

  } catch (error) {
    console.error("Server Error:", error);

    res.status(500).json({
      error: "Terjadi kesalahan pada server. Coba lagi."
    });
  }
});

// Jalankan server
const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Xenn AI berjalan di http://localhost:${port}`);
});
