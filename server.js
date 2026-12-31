import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";
import chatHandler from "./api/chat.js";
import imageHandler from "./api/image.js";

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

// API Chat XennAI (logika sama dengan di Vercel)
app.post("/api/chat", chatHandler);
app.post("/api/image", imageHandler);

// Jalankan server
const port = Number(process.env.PORT || 3000);

app.listen(port, () => {
  console.log(`Xenn AI berjalan di http://localhost:${port}`);
});
